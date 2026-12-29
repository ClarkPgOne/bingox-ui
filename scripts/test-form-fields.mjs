import assert from 'node:assert/strict'

// The compiled module is installed by testModels.
export async function testFormFields(page) {
  for (const mode of ['local', 'accept', 'reject']) await exerciseFields(page, mode)
  await testCompositeChanges(page)
  await testUpload(page)
  await testSuggestions(page)
  await testImmediateSubmit(page)
}

// Keep the same field actions for local state, accepted edits and rejected edits.
async function exerciseFields(page, mode) {
  await page.setContent('<main></main>')
  await page.evaluate((mode) => {
    window.results = { edits: 0, format: [], submitted: null }
    const options = ['a', 'b', 'c'].map((value) => ({ value, label: value.toUpperCase() }))
    const paths = [
      { ...options[0], children: [options[1], options[2]] },
      { ...options[1], children: [options[0]] },
    ]
    function field(component, name, initial, extra = {}) {
      const value = ui.signal(initial)
      const props = {
        name,
        ...extra,
        onUpdateValue(next) {
          results.edits++
          if (mode === 'accept') value.value = next
        },
      }
      if (mode === 'local') props.defaultValue = initial
      else Object.defineProperty(props, 'value', { get: () => value.value })
      return component(props)
    }
    ui.mount(
      () =>
        ui.Form({
          onSubmit: (data) => {
            results.submitted = [...data]
          },
          children: [
            field(ui.AutoComplete, 'auto', 'alpha', { items: ['alpha', 'beta'] }),
            field(ui.Mentions, 'note', 'hello', { options, showCount: true, clearable: true }),
            field(ui.CheckboxGroup, 'checks', ['a'], { options, selectAll: true }),
            field(ui.ColorPicker, 'color', '#11223380', {
              colors: ['#112233', '#abcdef'],
              alpha: true,
              gradient: true,
              onFormat: (v) => results.format.push(v),
            }),
            field(ui.Transfer, 'pick', ['a'], { options }),
            field(ui.DatePicker, 'date', '2026-01-02', { clearable: true }),
            field(ui.DateRangePicker, 'range', ['2026-01-02', '2026-01-06'], { clearable: true }),
            field(ui.DateTimePicker, 'stamp', '2026-01-02T10:15', { clearable: true }),
            field(ui.TimePicker, 'time', '08:15'),
            field(ui.TimeRangePicker, 'times', ['09:30', '17:00']),
            field(ui.Cascader, 'path', ['a', 'b'], { options: paths }),
            field(ui.Cascader, 'multi', ['a/b'], { options: paths, multiple: true }),
            field(ui.TreeSelect, 'tree', 'a', { nodes: options, clearable: true }),
            field(ui.TreeSelect, 'trees', ['a', 'b'], {
              nodes: options,
              multiple: true,
              clearable: true,
            }),
            field(ui.ToggleGroup, 'toggles', ['a'], { options }),
            field(ui.EditableText, 'title', 'old'),
          ],
        }),
      'main',
    )
    const button = document.createElement('button')
    button.type = 'reset'
    button.textContent = 'Reset'
    document.querySelector('form').append(button)
  }, mode)
  const read = () =>
    page.locator('form').evaluate(async (form) => {
      await ui.nextTick()
      const data = new FormData(form)
      const find = (s) => form.querySelector(s)
      const all = (s) => [...form.querySelectorAll(s)]
      return {
        fields: Object.fromEntries([...new Set(data.keys())].map((k) => [k, data.getAll(k)])),
        display: {
          note: find('.bx-mention-foot small').textContent,
          color: [
            find('[type=color]').value,
            find('.bx-alpha').value,
            find('.bx-colors output').textContent,
          ],
          checks: all('.bx-checks input').map((e) => [e.checked, e.indeterminate]),
          dates: all('.bx-date > .bx-btn').map((el) => el.textContent),
          time: all('.bx-time select, .bx-cascade select').map((el) => el.value),
          selected: all('.bx-transfer > div:last-of-type button').map((el) => el.textContent),
          title: find('.bx-edit-trigger')?.textContent,
          toggles: all('.bx-toggles button').map((el) => el.getAttribute('aria-pressed')),
        },
        valid: form.checkValidity(),
      }
    })
  const initial = await read()
  await page.evaluate(async () => {
    const all = (selector) => [...document.querySelectorAll(selector)]
    const first = (selector) => document.querySelector(selector)
    const edit = (element, value) => {
      element.value = value
      element.dispatchEvent(new Event('input', { bubbles: true }))
      if (element instanceof HTMLSelectElement)
        element.dispatchEvent(new Event('change', { bubbles: true }))
    }
    edit(first('[name=auto]'), 'beta')
    edit(first('[name=note]'), 'changed')
    first('.bx-checks input').click()
    edit(first('input[type=color]'), '#abcdef')
    edit(first('.bx-alpha'), '64')
    first('.bx-transfer button').click()
    for (const button of all('.bx-clear-date')) button.click()
    edit(first('.bx-time select'), '11')
    edit(first('.bx-time-range select'), '12')
    edit(all('.bx-cascade select')[1], 'c')
    const multi = first('select[name=multi]')
    multi.options[1].selected = true
    multi.dispatchEvent(new Event('input', { bubbles: true }))
    all('.bx-toggles button')[1].click()
    first('.bx-edit-trigger').click()
    await ui.nextTick()
    edit(first('.bx-editable input:not([type=hidden])'), 'new')
    first('.bx-editable button').click()
  })
  const edited = await read()
  const edits = await page.evaluate(() => results.edits)
  await page.locator('form').evaluate((el) => {
    el.addEventListener('reset', (e) => e.preventDefault(), { once: true })
    el.reset()
  })
  const cancelled = await read()
  await page.locator('button[type=reset]').click()
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  const restored = await read()
  await page.locator('form').evaluate((el) => el.requestSubmit())
  const result = await page.evaluate(() => window.results)
  assert.equal(result.edits, edits, 'Reset should not emit model updates')
  assert.deepEqual(cancelled, edited, 'Cancelled reset must preserve edits')
  const expected = mode === 'accept' ? edited : initial
  assert.deepEqual(restored, expected, mode + ' reset')
  assert.equal(restored.valid, true)
  assert.deepEqual(
    result.submitted,
    Object.entries(expected.fields).flatMap(([name, values]) => values.map((v) => [name, v])),
    mode + ' submission',
  )
  if (mode === 'reject') {
    assert.deepEqual(edited, initial, 'Rejected edits must not leak to inputs or displays')
    assert.deepEqual(result.format, [])
  } else {
    assert.deepEqual(edited.fields, {
      auto: ['beta'],
      note: ['changed'],
      checks: ['a', 'b', 'c'],
      color: ['#abcdef40'],
      pick: ['a', 'b'],
      date: [''],
      range: [''],
      stamp: [''],
      time: ['11:15'],
      times: ['12:30', '17:00'],
      path: ['a', 'c'],
      multi: ['a/b', 'a/c'],
      toggles: ['b'],
      title: ['new'],
    })
  }
}

// A stale event here could validate or submit the previous row or time.
async function testCompositeChanges(page) {
  await page.setContent('<main></main>')
  const steps = await page.evaluate(async () => {
    const options = ['a', 'b'].map((value) => ({ label: value, value }))
    const events = []
    const snapshots = []
    ui.mount(
      () =>
        ui.Form({
          onValuesChange: (data) => events.push([...data]),
          children: [
            ui.CheckboxGroup({ name: 'checks', options, selectAll: true }),
            ui.Cascader({
              name: 'path',
              options: [{ ...options[0], children: options }, options[1]],
              defaultValue: ['a', 'a'],
            }),
            ui.TimePicker({ name: 'time', defaultValue: '08:10' }),
            ui.TimeRangePicker({ name: 'pair', defaultValue: ['09:10', '12:00'] }),
            ui.EditableText({ name: 'title', defaultValue: 'title' }),
            ui.Select({ name: 'select', options, searchable: true }),
            ui.Field({
              label: 'Name',
              children: ui.InputGroup({
                label: 'Name',
                children: ui.Input({ name: 'wrapped', defaultValue: 'original' }),
              }),
            }),
          ],
        }),
      'main',
    )
    const el = (s) => document.querySelector(s)
    const read = async (step, notify = true) => {
      await ui.nextTick()
      const fields = [...new FormData(el('form'))]
      snapshots.push({ step, actual: events.splice(0), expected: notify ? [fields] : [] })
    }
    const change = (s, v) => {
      const input = el(s)
      input.value = v
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }
    await ui.nextTick()
    el('.bx-checks input').click()
    await read('select all')
    change('.bx-cascade select', 'b')
    await read('change ancestor')
    change('.bx-time select', '10')
    await read('change hour')
    change('.bx-time-range select', '14')
    await read('invalid time range')
    const invalid = !el('form').checkValidity()
    el('.bx-edit-trigger').click()
    await ui.nextTick()
    change('.bx-editable input:not([type=hidden])', 'edited')
    await read('draft', false)
    el('.bx-editable button').click()
    await read('save draft')
    change('[name=wrapped]', 'updated')
    await read('grouped field')
    change('input[role=combobox]', 'b')
    await read('select search', false)
    el('form').reset()
    await ui.nextTick()
    await ui.nextTick()
    return {
      snapshots,
      invalid,
      valid: el('form').checkValidity(),
      wrapped: el('[name=wrapped]').value,
    }
  })
  for (const { actual, expected, step } of steps.snapshots) assert.deepEqual(actual, expected, step)
  assert.ok(steps.invalid && steps.valid)
  assert.equal(steps.wrapped, 'original')
}

// File input and change both fire before an asynchronous decision is available.
async function testUpload(page) {
  await page.setContent('<main></main>')
  await page.evaluate(() => {
    const kept = new File(['kept'], 'kept.txt')
    window.events = []
    window.sent = []
    ui.mount(
      () =>
        ui.Form({
          rules: { file: () => window.fileRule ?? '' },
          onValuesChange: (d) => events.push(d.get('file').name),
          onSubmit: (d) => sent.push([d.get('file').name, d.get('locked').name]),
          children: [
            ui.Upload({
              name: 'file',
              beforeUpload: () =>
                new Promise((r) => {
                  window.finish = r
                }),
            }),
            ui.Upload({ name: 'locked', fileList: [kept], onFiles() {} }),
          ],
        }),
      'main',
    )
  })
  const form = page.locator('form')
  const choose = (name, file) =>
    page
      .locator('[name=' + name + ']')
      .setInputFiles({ name: file, mimeType: 'text/plain', buffer: Buffer.from('test') })
  const state = () =>
    form.evaluate((el) => {
      const data = new FormData(el)
      return {
        files: [data.get('file').name, data.get('locked').name],
        shown: Array.from(el.querySelectorAll('.bx-upload-item span'), (item) => item.textContent),
        events,
      }
    })
  const original = { files: ['', 'kept.txt'], shown: ['kept.txt'], events: [] }
  await choose('locked', 'other.txt')
  assert.deepEqual(await state(), original)
  await choose('file', 'one.txt')
  await form.evaluate((el) => el.requestSubmit())
  assert.deepEqual(await page.evaluate(() => sent), [])
  assert.deepEqual(await state(), original)
  await page.evaluate(() => finish(true))
  const accepted = {
    files: ['one.txt', 'kept.txt'],
    shown: ['one.txt', 'kept.txt'],
    events: ['one.txt'],
  }
  assert.deepEqual(await state(), accepted)
  // Start a form rule first, then select a different file while the rule is pending.
  // FormData still holds one.txt, but it must not be submitted during beforeUpload.
  await form.evaluate((el) => {
    window.fileRule = new Promise((resolve) => {
      window.finishRule = resolve
    })
    el.requestSubmit()
  })
  await choose('file', 'bad.txt')
  await page.evaluate(() => finishRule(''))
  assert.deepEqual(await page.evaluate(() => sent), [])
  await form.evaluate((el) => el.requestSubmit())
  await page.evaluate(() => finish(false))
  assert.equal(await form.locator('[role=alert]').count(), 0)
  assert.deepEqual(await state(), accepted)
  await form.evaluate((el) => {
    el.addEventListener('reset', (e) => e.preventDefault(), { once: true })
    el.reset()
    el.requestSubmit()
  })
  assert.deepEqual(await state(), accepted)
  assert.deepEqual(await page.evaluate(() => sent), [['one.txt', 'kept.txt']])
  await choose('file', 'old.txt')
  await form.evaluate((el) => el.reset())
  await page.evaluate(() => finish(true))
  assert.deepEqual(await state(), { ...original, events: ['one.txt'] })
}

async function testSuggestions(page) {
  await page.setContent('<main></main>')
  await page.evaluate(() => {
    window.picked = []
    const options = [{ label: 'Ada', value: 'ada' }]
    ui.mount(
      () =>
        ui.Form({
          children: [
            ui.AutoComplete({ name: 'city', defaultValue: 'York', items: ['London', 'York'] }),
            ui.Mentions({
              name: 'mention',
              options,
              defaultValue: 'Hi',
              onSelect: (o) => picked.push(o.value),
            }),
            ui.Mentions({
              name: 'fixed',
              options,
              value: '@a',
              onUpdateValue() {},
              onSelect: (o) => picked.push(o.value),
            }),
          ],
        }),
      'main',
    )
  })
  const form = page.locator('form')
  const data = () => form.evaluate((el) => Object.fromEntries(new FormData(el)))
  await page.fill('[name=city]', 'Lo')
  await page.press('[name=city]', 'Enter')
  await page.fill('[name=mention]', 'Hi @a')
  await page.press('[name=mention]', 'Enter')
  await page.locator('[name=fixed]').press('End')
  await page.press('[name=fixed]', 'Enter')
  assert.deepEqual(await data(), { city: 'London', mention: 'Hi @ada ', fixed: '@a' })
  assert.deepEqual(await page.evaluate(() => picked), ['ada'])
  await form.evaluate((el) => el.reset())
  assert.deepEqual(await data(), { city: 'York', mention: 'Hi', fixed: '@a' })
}

// The native reset returns before repeated and hidden controls finish rendering.
async function testImmediateSubmit(page) {
  await page.setContent('<main></main>')
  await page.evaluate(() => {
    const money = {
      formatter: (n) => '$ ' + n.toFixed(2),
      parser: (s) => Number(s.replace('$', '').trim()),
    }
    window.sent = []
    ui.mount(
      () =>
        ui.Form({
          children: [
            ui.InputNumber({ name: 'price', defaultValue: 129.5, ...money }),
            ui.InputNumber({ name: 'fixed', value: 3, onUpdateValue() {}, ...money }),
            ui.TimeRangePicker({ name: 'pair', seconds: true }),
            ui.TagInput({ name: 'tags', defaultValue: ['dev'] }),
            ui.Transfer({
              name: 'items',
              options: [
                { value: 'a', label: 'A' },
                { value: 'b', label: 'B' },
              ],
              defaultValue: ['a'],
            }),
          ],
          onSubmit: (d) => sent.push([...d]),
        }),
      'main',
    )
  })
  const fields = page.locator('.bx-number input[type=text]')
  await fields.first().fill('78.60')
  await fields.last().fill('23')
  assert.equal(await fields.last().inputValue(), '$ 3.00')
  await page.locator('.bx-chip-input button').click()
  await page.locator('.bx-transfer button').first().click()
  await page.locator('form').evaluate((form) => {
    form.requestSubmit()
    form.reset()
    form.requestSubmit()
  })
  await page.waitForFunction(() => sent.length === 2)
  const pair = [
    ['pair', '09:00:00'],
    ['pair', '18:00:00'],
  ]
  assert.deepEqual(await page.evaluate(() => sent), [
    [['price', '78.6'], ['fixed', '3'], ...pair, ['items', 'a'], ['items', 'b']],
    [['price', '129.5'], ['fixed', '3'], ...pair, ['tags', 'dev'], ['items', 'a']],
  ])
  assert.equal(await fields.first().inputValue(), '$ 129.50')
}
