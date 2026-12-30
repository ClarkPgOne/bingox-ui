import assert from 'node:assert/strict'

// Test the compiled components inside a real Form. A correct label alone
// cannot establish what the browser validates or sends.
export async function testPickerUpdates(page) {
  await testChoices(page)
  await testRemoteUsers(page)
  await testDisabledPanels(page)
  await testDisabledMenu(page)
  await testReflow(page)
}

async function testChoices(page) {
  const cases = await page.evaluate(async () => {
    const { createForm, Form, RolePicker, Select, mount, nextTick, signal } = adminUI
    const root = document.querySelector('main')
    const all = [
      { value: 'a', label: 'Sales' },
      { value: 'b', label: 'Reviewer' },
      { value: 'c', label: 'Locked', disabled: true },
    ]
    const results = []
    for (const mode of ['checkbox', 'select', 'single', 'multiple']) {
      const role = mode === 'checkbox' || mode === 'select'
      const multiple = mode !== 'single'
      const name = multiple ? 'item[]' : 'item'
      const asValue = (key) => (multiple ? [key] : key)
      const options = signal(all)
      const controller = createForm()
      const updates = [],
        changes = [],
        sends = []
      function setup(controlled) {
        const props = {
          name,
          get options() {
            return options.value
          },
          onUpdateValue: (value) => updates.push(value),
          ...(controlled ? { value: asValue('a') } : { defaultValue: asValue('a') }),
          ...(role ? { display: mode, minCount: 1 } : { virtual: true, multiple, required: true }),
          maxCount: 1,
        }
        return mount(
          () =>
            Form({
              controller,
              onSubmit: (data) => sends.push(data.getAll(name)),
              onValuesChange: (data) => changes.push(data.getAll(name)),
              children: role ? RolePicker(props) : Select(props),
            }),
          root,
        )
      }
      async function submit() {
        const valid = await controller.validate()
        const form = root.querySelector('form')
        form.requestSubmit()
        await nextTick()
        return [valid, new FormData(form).getAll(name), sends.splice(0)]
      }
      const write = (value) => controller.setValues({ [name]: value })
      let dispose = setup(false)
      await nextTick()
      const result = { mode, initial: await submit() }
      write(asValue('b'))
      result.immediate = controller.getValue(name)
      result.replaced = await submit()
      if (multiple) write(['a', 'b'])
      write(asValue('c'))
      write(asValue('missing'))
      result.protected = await submit()
      // Invalidate the current selection and, separately, the reset default.
      options.value = all.slice(0, 1)
      result.removed = await submit()
      if (role)
        result.canChoose = root.querySelector('option[value=a],input[value=a]')?.disabled === false
      else result.noStaleOptions = root.querySelector('select').options.length === 0
      options.value = all.slice(1)
      controller.reset()
      await controller.getSettledValues()
      result.reset = await submit()
      write(asValue('b'))
      result.recoveryValid = root.querySelector('form').checkValidity()
      result.recovered = await submit()
      options.value = []
      result.empty = await submit()
      result.updates = updates.splice(0)
      result.changes = changes.splice(0)
      dispose()

      options.value = all
      dispose = setup(true)
      await nextTick()
      write(asValue('b'))
      result.rejected = await submit()
      result.proposals = updates
      result.rejectedChanges = changes
      dispose()
      results.push(result)
    }
    return results
  })
  const valid = (key) => [true, [key], [[key]]]
  for (const c of cases) {
    const value = c.mode === 'single' ? 'b' : ['b']
    assert.deepEqual(c.initial, valid('a'), c.mode)
    assert.equal(c.immediate, 'b', c.mode + ' synchronous read after setValues')
    for (const key of ['replaced', 'protected', 'recovered'])
      assert.deepEqual(c[key], valid('b'), c.mode + ' ' + key)
    for (const key of ['removed', 'reset', 'empty'])
      assert.deepEqual(c[key], [false, [], []], c.mode + ' ' + key)
    assert.equal(c.canChoose ?? c.noStaleOptions, true, c.mode)
    assert.equal(c.recoveryValid, true, c.mode + ' native validation after replacement')
    assert.deepEqual(c.updates, [value, value], c.mode + ' model updates')
    assert.deepEqual(c.changes, [['b'], ['b']], c.mode + ' committed changes')
    assert.deepEqual(c.rejected, valid('a'), c.mode + ' rejection')
    assert.deepEqual(c.proposals, [value], c.mode)
    assert.deepEqual(c.rejectedChanges, [], c.mode)
  }
}

async function testRemoteUsers(page) {
  await page.evaluate(() => {
    const { Form, mount, UserPicker } = adminUI
    const users = [
      { value: 'a', label: 'Alex' },
      { value: 'b', label: 'Bella' },
    ]
    let calls = 0
    window.pickerTest = { sent: [] }
    pickerTest.dispose = mount(
      () =>
        Form({
          onSubmit: (data) => pickerTest.sent.push(data.get('owner')),
          children: UserPicker({
            name: 'owner',
            all: 'All creators',
            async loadOptions(q) {
              if (q) return users.filter((user) => user.label.includes(q))
              // Some APIs already supply the empty option.
              return ++calls === 3 ? [{ value: '', label: 'Everyone' }, ...users] : users
            },
          }),
        }),
      document.querySelector('main'),
    )
  })
  const input = page.getByRole('combobox')
  const submit = () => page.locator('form').evaluate((form) => form.requestSubmit())
  try {
    await input.click()
    await page.getByRole('option', { name: 'Alex' }).click()
    await input.fill('Bella')
    const bella = page.getByRole('option', { name: 'Bella' })
    await bella.waitFor()
    await page.keyboard.press('Escape')
    assert.equal(await input.getAttribute('placeholder'), 'Alex')
    await submit()
    for (let i = 0; i < 2; i++) {
      await input.click()
      await bella.waitFor()
      assert.equal(await page.getByRole('option').count(), 3)
      await page.getByRole('option', { name: 'All creators' }).click()
      await submit()
    }
    assert.deepEqual(await page.evaluate(() => pickerTest.sent), ['a', '', ''])
  } finally {
    await disposePicker(page)
  }
}

async function disposePicker(page) {
  await page.evaluate(() => {
    pickerTest.dispose()
    delete window.pickerTest
  })
}

async function testDisabledPanels(page) {
  const day = '.bx-calendar button[aria-label="2026-12-12"]'
  for (const [name, option, initial] of [
    ['AutoComplete', '[role=option]', ['']],
    ['TreeSelect', '[role=treeitem]', ['b']],
    ['DatePicker', day, ['2026-12-01']],
    ['DateRangePicker', '.bx-combo-panel footer button', ['2026-12-01', '2026-12-09']],
    ['DateTimePicker', '.bx-combo-panel .bx-btn-primary', ['2026-12-01T08:15']],
  ]) {
    await page.evaluate(
      ({ name, initial }) => {
        const { signal, mount, Form } = adminUI
        const disabled = signal(false),
          updates = [],
          sent = []
        const dispose = mount(
          () =>
            Form({
              onSubmit: (data) => sent.push(data.getAll('field')),
              children: adminUI[name]({
                name: 'field',
                label: 'Editor',
                get disabled() {
                  return disabled.value
                },
                items: ['Sales'],
                nodes: [
                  { value: 'a', label: 'Sales' },
                  { value: 'b', label: 'Reviewer' },
                ],
                defaultValue: initial.length === 1 ? initial[0] : initial,
                presets: [{ label: 'December', value: ['2026-12-10', '2026-12-11'] }],
                onUpdateValue: (value) => updates.push(value),
              }),
            }),
          document.querySelector('main'),
        )
        window.pickerTest = { disabled, updates, sent, dispose }
      },
      { name, initial },
    )
    try {
      const trigger = page.locator('form [aria-expanded]').first()
      await trigger.click()
      const target = page.locator(option).first()
      await target.waitFor()
      if (name === 'DateTimePicker' || name === 'DateRangePicker') await page.locator(day).click()
      // Simulate a pending click arriving in the same turn as the parent update.
      await target.evaluate((el) => {
        pickerTest.disabled.value = true
        el.click()
      })
      await page.locator('form [popover]').waitFor({ state: 'detached' })
      assert.equal(await trigger.isDisabled(), true, name)
      assert.equal(await trigger.getAttribute('aria-expanded'), 'false', name)
      const result = await page.evaluate(async () => {
        const { disabled, updates, sent } = pickerTest
        const form = document.querySelector('form')
        form.requestSubmit()
        disabled.value = false
        await adminUI.nextTick()
        form.requestSubmit()
        return { updates, sent }
      })
      assert.deepEqual(result, { updates: [], sent: [[], initial] }, name)
      await trigger.click()
      await target.waitFor()
      if (name === 'DateTimePicker') {
        await target.click()
        assert.equal(await page.locator('input[name=field]').inputValue(), initial[0])
      } else if (name === 'DateRangePicker') {
        await page.locator(day).click()
        assert.equal(
          await trigger.getAttribute('aria-expanded'),
          'true',
          'Discard the start date draft',
        )
      }
    } finally {
      await disposePicker(page)
    }
  }
}

async function testDisabledMenu(page) {
  await page.evaluate(() => {
    const { signal, Menu, mount } = adminUI
    const disabled = signal([]),
      updates = []
    const dispose = mount(
      () =>
        Menu({
          items: ['Home', 'Reports', 'Help'],
          submenus: { Reports: ['Weekly'] },
          get disabledItems() {
            return disabled.value
          },
          onUpdateValue: (value) => updates.push(value),
        }),
      document.querySelector('main'),
    )
    window.pickerTest = { disabled, updates, dispose }
  })
  try {
    const button = (name) => page.getByRole('button', { name, exact: true })
    await button('Reports').click()
    await button('Weekly').evaluate((el) => {
      pickerTest.disabled.value = ['Reports']
      el.click()
    })
    await button('Weekly').waitFor({ state: 'hidden' })
    assert.equal(await button('Reports').getAttribute('aria-expanded'), 'false')
    assert.equal(await button('Home').getAttribute('aria-current'), 'page')
    await button('Home').press('ArrowDown')
    assert.equal(await button('Help').evaluate((el) => el === document.activeElement), true)
    await page.evaluate(() => {
      pickerTest.disabled.value = []
    })
    await button('Reports').click()
    await button('Weekly').click()
    assert.equal(await button('Weekly').getAttribute('aria-current'), 'page')
    assert.deepEqual(await page.evaluate(() => pickerTest.updates), ['Weekly'])
  } finally {
    await disposePicker(page)
  }
}

async function testReflow(page) {
  const viewport = page.viewportSize()
  try {
    for (const [name, dialog, width] of [
      ['UserPicker', false, 820],
      ['RolePicker', true, 820],
      ['Dropdown', false, 360],
      ['DatePicker', true, 820],
    ]) {
      await page.setViewportSize({ width, height: 740 })
      await page.evaluate(
        ({ name, dialog }) => {
          const { createForm, Form, Field, Input, Dialog, mount } = adminUI
          const controller = createForm()
          const dispose = mount(() => {
            const fields = Form({
              controller,
              children: [
                Field({ label: 'Reference', children: Input({ name: 'reference' }) }),
                Field({
                  label: 'Select',
                  children: adminUI[name]({
                    label: 'Select',
                    items: ['Sales'],
                    onSelect: () => {},
                    placement: 'top',
                    options: [{ value: 'a', label: 'Alex' }],
                  }),
                }),
              ],
            })
            return dialog
              ? Dialog({ open: true, title: 'Edit', onUpdateOpen: () => {}, children: fields })
              : fields
          }, document.querySelector('main'))
          window.pickerTest = { controller, dispose }
        },
        { name, dialog },
      )
      try {
        const field = page.locator('.bx-field').last()
        await field
          .locator('.bx-select-trigger,.bx-dropdown>button,.bx-date>button')
          .first()
          .click()
        await field.locator('[popover]').waitFor()
        const measure = () =>
          field.evaluate(async (el) => {
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            )
            const anchor = el
              .querySelector('.bx-select-field,.bx-dropdown>button,.bx-date')
              .getBoundingClientRect()
            const menu = el.querySelector('[popover]').getBoundingClientRect()
            return {
              top: anchor.top,
              gap: Math.max(menu.top - anchor.bottom, anchor.top - menu.bottom),
              above: menu.bottom < anchor.top,
              fits: menu.left >= 0 && menu.right <= innerWidth,
            }
          })
        const before = await measure()
        await page.evaluate(() => pickerTest.controller.setErrors({ reference: 'Already in use' }))
        const after = await measure()
        assert.ok(after.top > before.top + 2, name + ' should move')
        await page.evaluate(() => pickerTest.controller.setErrors({}))
        const restored = await measure()
        assert.ok(Math.abs(restored.top - before.top) <= 1, name)
        for (const rect of [before, after, restored]) {
          assert.ok(rect.fits && Math.abs(rect.gap - 6) <= 1, name + ' ' + JSON.stringify(rect))
          if (name === 'DatePicker') assert.ok(rect.above)
        }
      } finally {
        await disposePicker(page)
      }
    }
  } finally {
    await page.setViewportSize(viewport)
  }
}
