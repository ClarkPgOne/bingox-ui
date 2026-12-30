import assert from 'node:assert/strict'

// Exercise the packaged UI and the framework's optional model in one root.
export async function testSettledForms(page) {
  const actual = await page.evaluate(async () => {
    const {
      mount,
      signal,
      nextTick,
      Form,
      createForm,
      createState,
      Input,
      Checkbox,
      VerificationCode,
      RolePicker,
      RegisterForm,
      ResponsiveTable,
    } = adminUI
    const root = document.querySelector('main')
    const results = {}
    const controller = createForm()
    const name = signal(''),
      sends = []
    const options = ['one', 'two', 'three'].map((value) => ({ label: value, value }))
    let dispose = mount(
      () =>
        Form({
          controller,
          onSubmit: (data) => {
            results.submitted = Object.fromEntries(data)
          },
          children: [
            Input({
              name: 'name',
              get value() {
                return name.value
              },
              onUpdateValue: (v) => (name.value = v),
            }),
            Checkbox({
              name: 'derived',
              get value() {
                return !!name.value
              },
              onUpdateValue() {},
            }),
            VerificationCode({
              get scope() {
                return name.value
              },
              onSend: () => {
                sends.push(name.value)
              },
            }),
          ],
        }),
      root,
    )
    const find = (selector) => root.querySelector(selector)
    await nextTick()
    const input = find('input[name=name]')
    input.value = 'A'
    results.immediate = controller.getValues()
    const send = find('.bx-verification button')
    send.click()
    await nextTick()
    await nextTick()
    results.waiting = send.getAttribute('aria-disabled')
    send.click()
    input.value = 'B'
    send.click()
    await nextTick()
    await nextTick()
    results.sends = sends
    input.value = ''
    find('form').requestSubmit()
    await nextTick()
    results.settled = await controller.getSettledValues()
    controller.setValues({ name: 'C' })
    results.changed = controller.isDirty()
    controller.setErrors({ name: 'Try another name' })
    results.invalid = await controller.validate()
    results.error = find('[role=alert]')?.textContent
    controller.setValues({ name: 'D' })
    results.valid = await controller.validate()
    controller.reset()
    results.restored = await controller.getSettledValues()
    dispose()
    for (const display of ['checkbox', 'select']) {
      dispose = mount(
        () =>
          Form({
            controller,
            children: RolePicker({ name: 'roles[]', options, display, minCount: 1, maxCount: 1 }),
          }),
        root,
      )
      await nextTick()
      const empty = await controller.validate()
      controller.setValues({ 'roles[]': ['one'] })
      const first = await controller.validate()
      if (display === 'checkbox') find('[value=two]').click()
      else
        Array.from(find('select').options).find((o) => o.value === 'two')?.disabled ||
          (results.badLimit = find('select').outerHTML)
      const selected = await controller.getSettledValues()
      controller.reset()
      await nextTick()
      results[display] = [empty, first, selected.roles, await controller.validate()]
      dispose()
    }
    let shared, state
    const field = signal('before')
    dispose = mount(() => {
      state = createState(
        () => ({ project: field.value }),
        (v) => (field.value = v.project),
      )
      shared = createForm({ state, write: (values) => (field.value = values.project) })
      return Form({
        controller: shared,
        children: Input({
          name: 'project',
          get value() {
            return field.value
          },
          onUpdateValue: (v) => (field.value = v),
        }),
      })
    }, root)
    await nextTick()
    shared.setValues({ project: 'after' })
    results.shared = [shared.isDirty(), await shared.validate(), shared.getValue('project')]
    shared.reset()
    await nextTick()
    results.shared.push(shared.isDirty(), field.value)
    dispose()
    results.afterDispose = await shared.validate()
    dispose = mount(
      () =>
        RegisterForm({
          controller,
          confirmMessage: 'Mismatch',
          onSubmit: () => {
            results.unexpected = true
          },
        }),
      root,
    )
    await nextTick()
    controller.setValues({
      username: 'demo',
      email: 'demo@example.com',
      'new-password': 'test-one',
      'confirm-password': 'test-two',
    })
    results.mismatch = await controller.validate()
    results.message = find('.bx-rule-error')?.textContent
    controller.setValues({ 'confirm-password': 'test-one' })
    results.matched = await controller.validate()
    dispose()
    window.closeResponsive = mount(
      () =>
        ResponsiveTable({
          caption: 'Projects',
          columns: [
            { title: 'Project', minWidth: 130, hideInCards: true },
            { title: 'Extra', priority: 1, width: 130 },
            { title: 'Actions', actions: true, fixed: 'right', width: 100 },
          ],
          rows: [['A', 'B', 'C']],
        }),
      root,
    )
    return results
  })
  assert.deepEqual(actual.immediate, { name: 'A', derived: 'on' })
  assert.deepEqual(actual.submitted, { name: '' })
  assert.deepEqual(actual.settled, { name: '' })
  assert.equal(actual.waiting, 'true')
  assert.deepEqual(actual.sends, ['A', 'B'])
  assert.equal(actual.changed, true)
  assert.equal(actual.invalid, false)
  assert.equal(actual.error, 'Try another name')
  assert.equal(actual.valid, true)
  // Externally controlled inputs retain the accepted model.
  assert.equal(actual.restored.name, 'D')
  for (const mode of ['checkbox', 'select'])
    assert.deepEqual(actual[mode], [false, true, ['one'], false])
  assert.equal(actual.badLimit, undefined)
  assert.deepEqual(actual.shared, [true, true, 'after', false, 'before'])
  assert.equal(actual.afterDispose, false)
  assert.equal(actual.mismatch, false)
  assert.equal(actual.message, 'Mismatch')
  assert.equal(actual.matched, true)
  assert.equal(actual.unexpected, undefined)
  const box = page.locator('.bx-responsive-table')
  for (const [width, mode, count] of [
    [450, 'table', 3],
    [300, 'compact', 2],
    [210, 'cards', 0],
    [480, 'table', 3],
  ]) {
    assert.ok(
      await box.evaluate((el, width) => {
        el.style.width = width + 'px'
        const table = el.querySelector('.bx-table')
        return !table || table.scrollWidth <= table.clientWidth + 1
      }, width),
      'Fit the container even before ResizeObserver delivers the new width',
    )
    await page.locator('.bx-responsive-table[data-layout=' + mode + ']').waitFor()
    assert.equal(await box.locator('th').count(), count)
    if (mode === 'cards') {
      assert.match(await box.innerText(), /Extra/)
      assert.doesNotMatch(await box.innerText(), /Project/)
    }
  }
  await page.evaluate(() => window.closeResponsive())
}
