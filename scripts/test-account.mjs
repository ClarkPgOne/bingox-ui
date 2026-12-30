import assert from 'node:assert/strict'

export async function testAccount(page) {
  await page.evaluate(async () => {
    const {
      mount,
      signal,
      nextTick,
      createForm,
      Form,
      Input,
      PasswordInput,
      VerificationCode,
      PermissionTree,
      RolePicker,
      UserPicker,
      ResponsiveTable,
      Segmented,
    } = adminUI
    const controller = createForm()
    const account = signal(''),
      code = signal(''),
      roles = signal(['locked']),
      entries = [],
      requests = []
    const dispose = mount(
      () => [
        Form({
          controller,
          onSubmit(data) {
            entries.push(data.get('account'))
          },
          children: [
            Input({
              name: 'account',
              get value() {
                return account.value
              },
              onUpdateValue(value) {
                account.value = value.trim()
              },
            }),
            Input({ name: 'skip', disabled: true, onUpdateValue: () => entries.push('disabled') }),
            Input({ name: 'filled', variant: 'filled', invalid: true, icon: 'mail' }),
            Input({ name: 'constant', value: 'initial', onUpdateValue() {} }),
            PasswordInput({ strength: true, name: 'secret', autocomplete: 'new-password' }),
            VerificationCode({
              name: 'otp',
              cooldown: 1,
              get value() {
                return code.value
              },
              get scope() {
                return account.value
              },
              onUpdateValue(v) {
                code.value = v
              },
              onSend(signal) {
                requests.push({ signal, recipient: account.value })
                if (requests.length === 1) throw Error('test retry')
                if (requests.length === 2)
                  return new Promise((resolve) => {
                    window.probe.finish = resolve
                  })
              },
            }),
            PermissionTree({
              label: 'Policy',
              name: 'perm',
              groups: [
                {
                  label: 'Orders',
                  key: 'orders',
                  options: [
                    { label: 'Locked', value: 'locked', disabled: true },
                    { label: 'Review', value: 'review' },
                    { label: 'Read', value: 'read' },
                  ],
                },
              ],
              get value() {
                return roles.value
              },
              onUpdateValue(v) {
                roles.value = v
              },
            }),
            RolePicker({
              display: 'checkbox',
              name: 'roles[]',
              options: [
                { label: 'QA', value: 'qa' },
                { label: 'Sales', value: 'sales' },
              ],
            }),
            UserPicker({
              label: 'Owner',
              all: 'Everyone',
              options: [{ label: 'Alex', value: 'a' }],
            }),
            Segmented({
              equalWidth: true,
              block: true,
              wrap: false,
              size: 'sm',
              overflow: 'truncate',
              label: 'Method',
              options: [
                { label: 'A long account label', value: 'password' },
                { label: 'Code', value: 'code' },
                { label: 'Locked', value: 'locked', disabled: true },
              ],
            }),
          ],
        }),
        ResponsiveTable({
          caption: 'Access',
          hiddenColumns: [1],
          columns: [
            { title: 'Name', minWidth: 175 },
            { title: 'Hidden', width: 450 },
            { title: 'Actions', fixed: 'right', width: 100 },
          ],
          rows: [['User', 'extra', 'View']],
        }),
      ],
      document.querySelector('main'),
    )
    await nextTick()
    window.probe = { controller, account, code, requests, roles, entries, dispose }
  })
  if (page.context().browser()?.browserType().name() === 'chromium') await checkSurfaces(page)
  const get = (key) => page.locator('input[name=' + key + ']')
  const silent = (key, text) =>
    get(key).evaluate((el, v) => {
      el.value = v
    }, text)
  await silent('account', '  user-1 ')
  await silent('skip', 'disabled')
  await silent('constant', 'unaccepted')
  assert.deepEqual(
    await page.evaluate(() => [
      probe.controller.getValue('account'),
      probe.account.value,
      probe.controller.getValue('skip'),
      probe.controller.getValue('constant'),
    ]),
    ['user-1', 'user-1', null, 'initial'],
  )
  await get('account').dispatchEvent('compositionstart')
  await silent('account', 'draft')
  assert.equal(
    await page.evaluate(() => {
      probe.controller.sync()
      return probe.account.value
    }),
    'user-1',
  )
  await get('account').dispatchEvent('compositionend')
  await silent('account', 'change-only')
  await get('account').dispatchEvent('change')
  assert.equal(await page.evaluate(() => probe.account.value), 'change-only')
  const field = await get('secret').elementHandle()
  await get('secret').pressSequentially('demo-value-123')
  assert.ok(
    await field.evaluate(
      (el) => el.isConnected && el === document.activeElement && !el.hasAttribute('value'),
    ),
  )
  await silent('account', 'second')
  const send = page.getByRole('button', { name: 'Get code', exact: true })
  await send.click()
  await page.getByRole('alert').waitFor()
  await send.click()
  assert.equal(await send.getAttribute('aria-disabled'), 'true')
  await get('account').fill('changed')
  await page.evaluate(() => probe.finish())
  assert.deepEqual(
    await page.evaluate(() => probe.requests.map((r) => [r.recipient, r.signal.aborted])),
    [
      ['second', false],
      ['second', true],
    ],
  )
  await send.click()
  const resend = page.getByRole('button', { name: 'Resend', exact: true })
  assert.equal(await resend.getAttribute('aria-disabled'), 'true')
  await resend.evaluate((el) => el.click())
  assert.equal(await page.evaluate(() => probe.requests.length), 3)
  await page.waitForFunction(
    () => !document.querySelector('.bx-verification button').hasAttribute('aria-disabled'),
  )
  const pin = get('otp')
  const cells = page.locator('.bx-verification .bx-pin-input > span')
  const caret = (index) => cells.evaluateAll((items, i) => {
    const cell = items[i]
    return cell.hasAttribute('data-active') && getComputedStyle(cell, '::after').content !== 'none'
  }, index)
  await pin.focus()
  assert.ok(await caret(0))
  await pin.pressSequentially('012')
  assert.ok(await caret(3))
  await pin.press('ArrowLeft')
  assert.ok(await caret(2))
  await pin.press('Backspace')
  assert.equal(await pin.inputValue(), '02')
  assert.ok(await caret(1))
  await pin.fill('012345')
  assert.ok(await caret(5))
  assert.equal(await cells.last().getAttribute('data-active'), 'after')
  await pin.selectText()
  await page.locator('.bx-pin-input > span[data-selected]').last().waitFor()
  assert.equal(await caret(5), false)
  await pin.fill('')
  await pin.blur()
  assert.equal(await caret(0), false)
  await silent('otp', '023455')
  await page.evaluate(() => document.querySelector('form').requestSubmit())
  assert.deepEqual(await page.evaluate(() => [probe.code.value, probe.entries]), [
    '023455',
    ['changed'],
  ])
  await page.getByText('Review', { exact: true }).click()
  const parent = page.getByRole('checkbox', { name: 'Orders' })
  assert.ok(await parent.evaluate((el) => el.indeterminate))
  await page.getByText('Orders', { exact: true }).click()
  assert.deepEqual(await page.evaluate(() => probe.roles.value), ['locked', 'review', 'read'])
  await page.getByText('Orders', { exact: true }).click()
  assert.deepEqual(await page.evaluate(() => probe.roles.value), ['locked'])
  await page.getByText('QA', { exact: true }).click()
  await page.getByText('Sales', { exact: true }).click()
  assert.deepEqual(await page.evaluate(() => probe.controller.getValues().roles), ['qa', 'sales'])
  const owner = page.getByRole('combobox', { name: 'Owner' })
  await owner.fill('Ale')
  await page.getByRole('option', { name: 'Alex' }).click()
  await page.locator('.bx-segmented').evaluate((el) => {
    el.style.width = '170px'
  })
  // Truncated text sits above the transparent radio and receives the pointer itself.
  const method = page.getByRole('radiogroup', { name: 'Method' })
  for (const label of await method.locator('label').all()) {
    const radio = label.locator('input')
    const cursor = (await radio.isDisabled()) ? 'not-allowed' : 'pointer'
    const text = label.locator('span')
    await text.hover()
    assert.equal(await text.evaluate((el) => getComputedStyle(el).cursor), cursor)
    assert.equal(await radio.evaluate((el) => getComputedStyle(el).cursor), cursor)
  }
  await method.getByText('Code', { exact: true }).click()
  assert.ok(await method.getByRole('radio', { name: 'Code' }).isChecked())
  const panel = page.locator('.bx-responsive-table')
  // Check the resize itself, before the observer can recalculate column widths.
  const stickyWidth = await panel.evaluate((el) => {
    el.style.width = '320px'
    return el.querySelector('th[data-fixed]').getBoundingClientRect().width
  })
  assert.ok(Math.abs(stickyWidth - 100) < 1)
  await panel.locator('table').waitFor()
  assert.equal(await panel.locator('th[data-fixed]').innerText(), 'Actions')
  await panel.evaluate((el) => {
    el.style.width = '240px'
  })
  await panel.locator('.bx-table-cards').waitFor()
  assert.doesNotMatch(await panel.innerText(), /Hidden/)
  await page.evaluate(() => document.querySelector('form').reset())
  await page.waitForFunction(() => document.querySelector('input[name=secret]').value === '')
  await page.evaluate(() => probe.dispose())
  assert.equal(await page.evaluate(() => probe.controller.getValue('account')), null)
}

// Assert the actual browser autofill pseudo-class without reading saved credentials.
async function checkSurfaces(page) {
  const cdp = await page.context().newCDPSession(page)
  try {
    await cdp.send('DOM.enable')
    await cdp.send('CSS.enable')
    const { root } = await cdp.send('DOM.getDocument')
    for (const name of ['account', 'filled', 'skip', 'secret']) {
      const selector = 'input[name=' + name + ']'
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
      await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['autofill'] })
      for (const theme of ['light', 'dark']) {
        const matches = await page.locator(selector).evaluate(async (input, theme) => {
          document.documentElement.dataset.bxTheme = theme
          // The field background transitions between themes.
          await Promise.all(
            input.parentElement.getAnimations().map((animation) => animation.finished),
          )
          const style = getComputedStyle(input)
          return (
            style.boxShadow.includes(getComputedStyle(input.parentElement).backgroundColor) &&
            style.caretColor === style.webkitTextFillColor
          )
        }, theme)
        assert.ok(matches, name + ' in ' + theme)
      }
    }
    await page.emulateMedia({ forcedColors: 'active' })
    assert.equal(
      await page.locator('[name=secret]').evaluate((el) => getComputedStyle(el).boxShadow),
      'none',
    )
  } finally {
    await cdp.detach()
    await page.emulateMedia({ forcedColors: 'none' })
    await page.evaluate(() => {
      delete document.documentElement.dataset.bxTheme
    })
  }
}
