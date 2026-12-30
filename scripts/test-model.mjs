import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { testFormFields } from './test-form-fields.mjs'

// Exercise the same compiled controls a package consumer imports.
export async function testModels(page) {
  const { outputFiles } = await build({
    stdin: {
      contents: `
        export { mount, signal, nextTick } from 'bingox'
        export { bindText, useValueModel } from './src/ui/model.ts'
        export {
          AutoComplete, Cascader, Checkbox, CheckboxGroup, ColorPicker, DatePicker,
          DateRangePicker, DateTimePicker, EditableText, Field, Form, FormList, Input,
          InputGroup, InputNumber, Mentions, PinInput, Radio, Rate, Select, Slider, Switch,
          TagInput, Textarea, TimePicker, TimeRangePicker, ToggleGroup, Transfer, TreeSelect, Upload
        } from './lib/index.js'
      `,
      resolveDir: process.cwd(),
    },
    format: 'iife',
    globalName: 'ui',
    bundle: true,
    write: false,
  })
  await page.setContent('<form></form>')
  await page.addScriptTag({ content: outputFiles[0].text })
  // Exercise the text adapter on an existing input before its first sync.
  const handoff = await page.evaluate(async () => {
    const { bindText, mount, useValueModel } = ui
    const results = []
    for (const mode of ['accept', 'reject', 'local', 'untouched', 'newer', 'input', 'disposed']) {
      const form = document.querySelector('form')
      form.innerHTML = '<input>'
      const input = form.firstChild
      if (mode !== 'untouched') input.value = 'early'
      const edits = []
      const props = {
        value: mode === 'local' ? undefined : 'saved',
        onUpdateValue(value) {
          edits.push(value)
          if (mode === 'accept') props.value = value.toUpperCase()
        },
      }
      const model = useValueModel(props, 'local')
      const dispose = mount(() => {
        bindText(input, model)
        return input
      }, form)
      if (mode === 'disposed') dispose()
      if (mode === 'newer') props.value = 'newer'
      if (mode === 'input') {
        input.value = 'last'
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
      await Promise.resolve()
      results.push([input.value, model.value, edits])
      dispose()
    }
    return results
  })
  assert.deepEqual(handoff, [
    ['EARLY', 'EARLY', ['early']],
    ['saved', 'saved', ['early']],
    ['early', 'early', ['early']],
    ['saved', 'saved', []],
    ['newer', 'newer', []],
    ['saved', 'saved', ['last']],
    ['early', 'saved', []],
  ])
  const transfers = await page.evaluate(async () => {
    const { bindText, mount, signal, useValueModel } = ui
    const results = []
    for (const tag of ['input', 'textarea']) {
      for (const mode of ['per-row', 'shared', 'receiver-only', 'unchanged']) {
        const form = document.querySelector('form')
        const field = document.createElement(tag)
        field.defaultValue = 'saved'
        field.value = 'early'
        const index = signal(0)
        const rows = [signal('saved'), signal('saved')]
        const edits = []
        const listeners = rows.map((row, id) => (value) => {
          edits.push([id, value])
          row.value = value
        })
        const shared = (value) => listeners[index.value](value)
        const model = useValueModel(
          {
            get value() {
              return mode === 'receiver-only' ? 'saved' : rows[index.value].value
            },
            get onUpdateValue() {
              if (mode === 'shared') return shared
              if (mode === 'unchanged') return (value) => shared(value)
              return listeners[index.value]
            },
          },
          '',
        )
        const dispose = mount(() => {
          bindText(field, model)
          return field
        }, form)
        if (mode !== 'unchanged') index.value = 1
        await Promise.resolve()
        const first = [field.value, rows.map((row) => row.value), edits.slice()]
        field.value = 'later'
        field.dispatchEvent(new Event('input', { bubbles: true }))
        results.push({ tag, mode, first, edits })
        dispose()
      }
    }
    return results
  })
  assert.equal(transfers.length, 8)
  for (const { tag, mode, first, edits } of transfers) {
    const unchanged = mode === 'unchanged'
    const proposals = unchanged ? [[0, 'early']] : []
    const text = unchanged ? 'early' : 'saved'
    assert.deepEqual(first, [text, [text, 'saved'], proposals], tag + ' ' + mode)
    assert.deepEqual(edits, [...proposals, [unchanged ? 0 : 1, 'later']], tag + ' ' + mode)
  }
  // Both fields can be pending before their first hydration microtask.
  // Accepting the first edit replaces the immutable record. The second
  // proposal still belongs to it unless its owner or value actually changed.
  const pendingFields = await page.evaluate(async () => {
    const { bindText, mount, signal, useValueModel } = ui
    const results = {}
    for (const mode of [
      'both',
      'inline',
      'refresh',
      'next',
      'swap',
      'newer',
      'receiver',
      'dispose',
    ]) {
      const record = signal({ id: 0, name: 'name', notes: 'notes', flag: false })
      const edits = []
      const form = document.querySelector('form')
      const first = document.createElement('input')
      const last = document.createElement('textarea')
      first.defaultValue = 'name'
      first.value = mode === 'refresh' ? 'name' : 'entered'
      last.defaultValue = 'notes'
      last.value = 'edited'
      const replace = (change) => (record.value = { ...record.value, ...change })
      const receiver = signal(false)
      const bind = (el, key) => {
        const save = (value) => {
          edits.push([record.value.id, key, value])
          replace({ [key]: value })
        }
        const other = () => edits.push('wrong receiver')
        const model = useValueModel(
          {
            get value() {
              return record.value[key]
            },
            get onUpdateValue() {
              if (mode === 'inline') return (value) => save(value)
              if (key === 'notes' && mode === 'receiver' && receiver.value) return other
              return save
            },
          },
          '',
        )
        bindText(el, model)
      }
      const dispose = mount(() => {
        bind(first, 'name')
        bind(last, 'notes')
        return [first, last]
      }, form)
      if (mode === 'refresh') replace({ flag: true })
      if (mode === 'swap') replace({ id: 1 })
      if (mode === 'receiver') receiver.value = true
      if (mode === 'newer') replace({ notes: 'accepted' })
      if (mode === 'dispose') dispose()
      if (mode === 'next') {
        first.value = 'latest'
        first.dispatchEvent(new Event('input', { bubbles: true }))
      }
      await Promise.resolve()
      results[mode] = [edits, [record.value.name, record.value.notes], [first.value, last.value]]
      dispose()
    }
    return results
  })
  for (const [mode, observation] of Object.entries(pendingFields)) {
    const name = ['swap', 'dispose', 'refresh'].includes(mode)
      ? 'name'
      : mode === 'next'
        ? 'latest'
        : 'entered'
    const notes = ['swap', 'dispose', 'receiver'].includes(mode)
      ? 'notes'
      : mode === 'newer'
        ? 'accepted'
        : 'edited'
    const edits = []
    if (name !== 'name') edits.push([0, 'name', name])
    if (notes === 'edited') edits.push([0, 'notes', notes])
    assert.deepEqual(
      observation,
      [edits, [name, notes], mode === 'dispose' ? ['entered', 'edited'] : [name, notes]],
      mode,
    )
  }
  const result = await page.evaluate(async () => {
    const { mount, signal, nextTick, Input, Textarea, Checkbox, Switch, Radio, Select } = ui
    const form = document.querySelector('form')
    const data = () => Object.fromEntries(new FormData(form))
    const edits = []
    const notify = (value) => edits.push(value)
    const text = signal('kept')
    const options = ['a', 'b', 'c'].map((value) => ({ value, label: value }))
    const ready = signal(false)
    const dispose = mount(
      () => [
        Input({
          name: 'text',
          clearable: true,
          get value() {
            return text.value
          },
          onUpdateValue(value) {
            notify(value)
            if (value && value !== 'refused') text.value = value.toUpperCase()
          },
        }),
        Textarea({ name: 'notes', defaultValue: 'local', onUpdateValue: notify }),
        Checkbox({ name: 'box', value: false, onUpdateValue: notify }),
        Switch({ name: 'toggle', value: false, onUpdateValue: notify }),
        Checkbox({
          name: 'always',
          value: true,
          inputValue: 'x',
          indeterminate: true,
          onUpdateValue: notify,
        }),
        Checkbox({ name: 'saved', defaultValue: true, inputValue: 'yes', onUpdateValue: notify }),
        Radio({ name: 'radio', value: 'a', options, onUpdateValue: notify }),
        Select({ name: 'pick', value: 'a', options, onUpdateValue: notify }),
        Select({ name: 'many', multiple: true, value: ['b'], options, onUpdateValue: notify }),
        Select({
          name: 'late',
          value: 'c',
          get options() {
            return ready.value ? options : []
          },
          onUpdateValue: notify,
        }),
      ],
      form,
    )
    await nextTick()
    const { text: input, notes, box, toggle, always, saved, radio, pick, many } = form.elements
    const type = (el, value, isComposing = false) => {
      el.value = value
      el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing }))
    }
    const compose = (el, phase) =>
      el.dispatchEvent(new CompositionEvent('composition' + phase, { bubbles: true }))
    const during = []
    form.addEventListener('input', (e) => {
      during.push(new FormData(form).getAll(e.target.name))
    })
    type(input, 'refused')
    box.click()
    toggle.click()
    always.click()
    radio[1].click()
    pick.value = 'c'
    pick.dispatchEvent(new Event('input', { bubbles: true }))
    pick.dispatchEvent(new Event('change', { bubbles: true }))
    many.options[0].selected = true
    many.dispatchEvent(new Event('change', { bubbles: true }))
    form.querySelector('.bx-input button').click()
    const refused = [data(), new FormData(form).getAll('many'), always.indeterminate]
    ready.value = true
    await nextTick()
    type(input, 'edit')
    const accepted = data()
    compose(input, 'start')
    type(input, '草稿', true)
    type(input, '测试a')
    const draft = [input.value, text.value]
    compose(input, 'end')
    type(input, '测试a')
    const committed = [input.value, text.value]
    compose(input, 'start')
    input.value = 'refused'
    compose(input, 'end')
    input.value = 'refused'
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }))
    compose(notes, 'start')
    type(notes, '拼', true)
    notes.value = '拼音'
    compose(notes, 'end')
    type(notes, '拼音')
    type(notes, '拼音!')
    saved.click()
    await nextTick()
    form.addEventListener('reset', (e) => e.preventDefault(), { once: true })
    form.reset()
    await nextTick()
    const canceled = data()
    compose(notes, 'start')
    type(notes, '待选', true)
    form.reset()
    await nextTick()
    notes.value = '迟到'
    compose(notes, 'end')
    type(notes, '迟到')
    const reset = data()
    dispose()
    type(input, 'disposed')
    return {
      refused,
      accepted,
      draft,
      committed,
      canceled,
      reset,
      edits,
      during: during.slice(0, 8),
    }
  })
  const initial = {
    text: 'kept',
    notes: 'local',
    always: 'x',
    saved: 'yes',
    radio: 'a',
    pick: 'a',
    many: 'b',
  }
  const after = { ...initial, late: 'c', text: '测试A' }
  const { saved, ...withoutSaved } = after
  assert.deepEqual(result, {
    refused: [initial, ['b'], true],
    accepted: { ...initial, late: 'c', text: 'EDIT' },
    draft: ['测试a', 'EDIT'],
    committed: ['测试A', '测试A'],
    canceled: { ...withoutSaved, notes: '拼音!' },
    reset: after,
    edits: [
      'refused',
      true,
      true,
      false,
      'b',
      'c',
      ['b', 'a'],
      '',
      'edit',
      '测试a',
      'refused',
      'refused',
      '拼音',
      '拼音!',
      false,
    ],
    during: [['kept'], [], [], ['x'], ['a'], ['a'], ['kept'], ['EDIT']],
  })

  // While a controlled option is absent, restoring the DOM projects only
  // available keys. The paired change event must not submit that projection.
  const late = await page.evaluate(async () => {
    const { mount, nextTick, Select, signal } = ui
    const form = document.querySelector('form')
    const options = signal(['a', 'b'])
    const edits = []
    const field = (name, value, multiple = false) =>
      Select({
        name,
        value,
        multiple,
        get options() {
          return options.value.map((value) => ({ value, label: value }))
        },
        onUpdateValue(value) {
          edits.push(value)
        },
      })
    const dispose = mount(() => [field('one', 'x'), field('many', ['x', 'a'], true)], form)
    await nextTick()
    const { one, many } = form.elements
    for (const field of [one, many]) {
      Array.from(field.options).find((option) => option.value === 'b').selected = true
      field.dispatchEvent(new Event('input', { bubbles: true }))
      field.dispatchEvent(new Event('change', { bubbles: true }))
    }
    const pending = Array.from(new FormData(form))
    one.value = 'a'
    one.dispatchEvent(new Event('change', { bubbles: true }))
    options.value = ['a', 'b', 'x']
    await nextTick()
    const restored = Array.from(new FormData(form))
    dispose()
    return { edits, pending, restored }
  })
  assert.deepEqual(late, {
    edits: ['b', ['a', 'b'], 'a'],
    pending: [['many', 'a']],
    restored: [
      ['one', 'x'],
      ['many', 'a'],
      ['many', 'x'],
    ],
  })

  // Chromium can finish composition without another input. Other IMEs send
  // a trailing input with the raw value or the reconciled DOM value.
  await page.setContent('<main></main>')
  const validations = await page.evaluate(async () => {
    const { mount, nextTick, signal, Form, Input, Textarea } = ui
    const calls = []
    const text = signal('')
    const dispose = mount(
      () =>
        Form({
          validateOn: 'input',
          rules: {
            text(value, data) {
              calls.push([value, data.get('notes')])
            },
          },
          onSubmit() {},
          children: [
            Input({
              name: 'text',
              get value() {
                return text.value
              },
              onUpdateValue(value) {
                text.value = value.toUpperCase()
              },
            }),
            Textarea({ name: 'notes' }),
          ],
        }),
      'main',
    )
    await nextTick()
    const { text: input, notes } = document.querySelector('form').elements
    function compose(el, value, isComposing = true) {
      el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      el.value = value
      el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing }))
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
    }
    compose(input, '测试a')
    await nextTick()
    compose(input, '测试b', false)
    input.value = '测试b'
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, inputType: 'insertFromComposition' }),
    )
    compose(notes, '拼音')
    notes.dispatchEvent(new InputEvent('input', { bubbles: true }))
    notes.value = '拼音!'
    notes.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }))
    await nextTick()
    dispose()
    return calls
  })
  assert.deepEqual(validations, [
    ['测试A', ''],
    ['测试B', ''],
    ['测试B', '拼音'],
    ['测试B', '拼音!'],
  ])

  // Real reset clicks can run microtasks earlier than a scripted form.reset().
  await page.setContent('<form><main></main><button type="reset">Reset</button></form>')
  await page.evaluate(() => {
    const { mount, Input, Select } = ui
    mount(
      () => [
        Input({ name: 'secret', type: 'password', value: 'kept', onUpdateValue() {} }),
        Select({
          name: 'virtual',
          options: [{ value: 'a', label: 'A' }],
          defaultValue: ['a'],
          virtual: true,
          multiple: true,
        }),
      ],
      'main',
    )
  })
  await page.locator('button[type=reset]').click()
  await page.waitForFunction(() => {
    const data = new FormData(document.querySelector('form'))
    return data.get('secret') === 'kept' && data.get('virtual') === 'a'
  })
  assert.equal(await page.locator('input[type=password]').getAttribute('value'), null)

  await testListModels(page)
  await testResetModels(page)
  await testControlledModels(page)
  await testFormFields(page)
}

// Deliberately leave the first entry unchanged. Checking FormData.get alone
// cannot detect a stale submission for a repeated field or a dependency.
async function testListModels(page) {
  await page.setContent('<main></main>')
  await page.evaluate(() => {
    const { mount, Form, FormList, TagInput } = ui
    window.log = { sent: [], changes: [], dirty: [] }
    mount(
      () =>
        Form({
          rules: {
            'members[]': (_, data, signal) =>
              new Promise((resolve) => {
                window.finishRule = () => resolve('')
                window.ruleSignal = signal
              }),
          },
          onSubmit: (data) => log.sent.push(data.getAll('members[]')),
          onDirtyChange: (dirty) => log.dirty.push(dirty),
          onValuesChange: (data) =>
            log.changes.push([data.getAll('members[]'), data.getAll('tags')]),
          children: [
            FormList({ name: 'members[]', defaultValue: ['A', 'B', 'C'], reorder: true }),
            TagInput({ name: 'tags', defaultValue: ['red', 'blue'] }),
          ],
        }),
      'main',
    )
    // Browsers can create a fresh File for every read of an empty file input.
    const file = document.createElement('input')
    file.name = 'upload'
    file.type = 'file'
    document.querySelector('form').append(file)
  })
  const form = page.locator('form')
  const submit = async () => {
    await form.evaluate((el) => el.requestSubmit())
    await page.waitForSelector('form[aria-busy=true]')
  }
  const resolve = async () => {
    await page.evaluate(() => window.finishRule())
    await page.waitForSelector('form[aria-busy=true]', { state: 'detached' })
  }
  const rows = page.locator('.bx-formlist > div')
  await submit()
  await rows.nth(1).locator('button').last().click()
  await resolve()
  assert.equal(await page.evaluate(() => ruleSignal.aborted), true)
  assert.deepEqual(await page.evaluate(() => log), {
    sent: [],
    dirty: [true],
    changes: [
      [
        ['A', 'C'],
        ['red', 'blue'],
      ],
    ],
  })

  // Change the second field without a DOM event to exercise the snapshot check.
  await submit()
  await rows
    .nth(1)
    .locator('input')
    .evaluate((el) => {
      el.value = 'D'
    })
  await resolve()
  assert.deepEqual(await page.evaluate(() => log.sent), [])
  // A rule may depend on a different field without a rule of its own.
  const tag = page.locator('input[name=tags]').first()
  await submit()
  await tag.evaluate((el) => {
    el.value = 'changed'
  })
  await resolve()
  assert.deepEqual(await page.evaluate(() => log.sent), [])
  await tag.evaluate((el) => {
    el.value = 'red'
  })
  await submit()
  await resolve()
  assert.deepEqual(await page.evaluate(() => log.sent), [['A', 'D']])

  await rows.nth(1).locator('input').fill('E')
  await rows.nth(1).locator('button').first().click()
  await page.locator('.bx-formlist > button').click()
  await page.locator('.bx-chip-input button').first().click()
  await page.locator('.bx-chip-input > input').press('Backspace')
  assert.deepEqual(await page.evaluate(() => log.changes), [
    [
      ['A', 'C'],
      ['red', 'blue'],
    ],
    [
      ['A', 'E'],
      ['red', 'blue'],
    ],
    [
      ['E', 'A'],
      ['red', 'blue'],
    ],
    [
      ['E', 'A', ''],
      ['red', 'blue'],
    ],
    [['E', 'A', ''], ['blue']],
    [['E', 'A', ''], []],
  ])
  assert.deepEqual(await page.evaluate(() => log.dirty), [true])
  await form.evaluate((el) => {
    el.addEventListener('reset', (e) => e.preventDefault(), { once: true })
    el.reset()
  })
  assert.deepEqual(await page.evaluate(() => log.dirty), [true])
  for (let i = 0; i < 2; i++) {
    await form.evaluate((el) => el.reset())
    await page.waitForFunction(
      () => document.querySelectorAll('.bx-chip-input button').length === 2,
    )
    assert.deepEqual(await form.evaluate((el) => new FormData(el).getAll('members[]')), [
      'A',
      'B',
      'C',
    ])
    assert.equal(await page.evaluate(() => log.dirty.at(-1)), false)
  }
  // Deferred reset cleanup must leave a subsequent submission alone.
  await form.evaluate((el) => {
    el.reset()
    el.requestSubmit()
  })
  await resolve()
  assert.deepEqual(await page.evaluate(() => log.sent.at(-1)), ['A', 'B', 'C'])
}

async function testResetModels(page) {
  await page.setContent('<form><main></main><button type="reset">Reset</button></form>')
  await page.evaluate(() => {
    const { mount, InputNumber, Slider, PinInput, TagInput, Rate } = ui
    mount(
      () => [
        InputNumber({ name: 'amount', defaultValue: 2 }),
        Slider({ name: 'percent', defaultValue: 20, unit: '%' }),
        PinInput({ name: 'code', defaultValue: '12', mask: true }),
        TagInput({ name: 'tags', defaultValue: ['dev'] }),
        Rate({ name: 'rating', defaultValue: 2 }),
      ],
      'main',
    )
  })
  const read = () =>
    page.locator('form').evaluate((form) => {
      const data = new FormData(form)
      const draft = form.querySelector('.bx-chip-input > input')
      return {
        amount: data.get('amount'),
        slider: [data.get('percent'), form.querySelector('.bx-slider output').textContent],
        pin: [data.get('code'), form.querySelector('.bx-pin-input').textContent],
        tags: [data.getAll('tags'), draft.value, draft.validity.valid],
        rating: [data.get('rating'), form.querySelectorAll('.bx-rate [data-on]').length],
      }
    })
  const initial = await read()
  await page.fill('[name=amount]', '7')
  await page.locator('[name=percent]').press('End')
  await page.fill('[name=code]', '1234')
  const draft = page.locator('.bx-chip-input > input')
  await draft.fill('ops')
  await draft.press('Enter')
  await draft.fill('pending')
  await page.locator('.bx-rate input').nth(3).click()
  const reset = page.locator('button[type=reset]')
  await reset.hover()
  const edited = await read()
  assert.deepEqual(edited, {
    amount: '7',
    slider: ['100', '100%'],
    pin: ['1234', '••••'],
    tags: [['dev', 'ops'], 'pending', false],
    rating: ['4', 4],
  })
  await page.locator('form').evaluate((el) => {
    el.addEventListener('reset', (e) => e.preventDefault(), { once: true })
    el.reset()
  })
  assert.deepEqual(await read(), edited)
  await reset.click()
  await page.waitForFunction(() => document.querySelector('[name=code]').value === '12')
  assert.deepEqual(await read(), initial)
  assert.equal(await page.locator('[name=code]').getAttribute('value'), null)
  await page.click('.bx-number button:last-child')
  await page.locator('[name=percent]').press('ArrowRight')
  assert.equal((await read()).amount, '3')
  assert.deepEqual((await read()).slider, ['21', '21%'])
}

async function testControlledModels(page) {
  await page.setContent('<main></main>')
  await page.evaluate(() => {
    const { mount, signal, Form, Slider, PinInput, Rate, TagInput, FormList } = ui
    window.accept = false
    window.completed = []
    window.changes = []
    function controlled(name, initial) {
      const current = signal(initial)
      return {
        name,
        get value() {
          return current.value
        },
        onUpdateValue(value) {
          if (window.accept) current.value = value
        },
      }
    }
    mount(
      () =>
        Form({
          onValuesChange: (data) => changes.push(Object.fromEntries(data)),
          children: [
            Slider(controlled('percent', 20)),
            PinInput(
              Object.assign(controlled('code', '12'), {
                onComplete: (code) => completed.push(code),
              }),
            ),
            Rate(controlled('rating', 2)),
            TagInput(controlled('tags', ['dev'])),
            FormList(controlled('members', ['A'])),
          ],
        }),
      'main',
    )
  })
  const read = () => page.locator('form').evaluate((form) => Object.fromEntries(new FormData(form)))
  const change = async () => {
    await page.locator('[name=percent]').press('End')
    await page.fill('[name=code]', '1234')
    await page.locator('.bx-rate input').nth(3).click()
  }
  const initial = await read()
  await change()
  await page.locator('.bx-chip-input button').click()
  await page.locator('.bx-formlist > button').click()
  assert.deepEqual(await read(), initial)
  assert.deepEqual(await page.evaluate(() => completed), [])
  assert.deepEqual(await page.evaluate(() => changes), [initial, initial, initial])
  await page.evaluate(() => {
    window.accept = true
  })
  await change()
  const accepted = { ...initial, percent: '100', code: '1234', rating: '4' }
  assert.deepEqual(await read(), accepted)
  assert.deepEqual(await page.evaluate(() => completed), ['1234'])
  assert.deepEqual(await page.evaluate(() => changes.at(-1)), accepted)
  await page.locator('form').evaluate((el) => el.reset())
  assert.deepEqual(await read(), accepted)
}
