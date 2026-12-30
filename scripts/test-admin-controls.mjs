import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { testSettledForms } from './test-settled-forms.mjs'
import { testAccount } from './test-account.mjs'
import { testPickerLayout } from './test-picker-layout.mjs'
import { testLiveState } from './test-live-state.mjs'
import { testPickerUpdates } from './test-picker-updates.mjs'

// Exercise compiled exports, not the documentation site's own controls.
export async function testAdminControls(page) {
  const { outputFiles } = await build({
    stdin: {
      contents: `
   export {createForm as createState} from 'bingox/forms'
   export { mount,signal,nextTick } from 'bingox'
   export { ConfigProvider,Field,Form,Input,InputNumber,Select,Radio,CheckboxGroup,Segmented,ToggleGroup,Tree,Sidebar,ResponsiveTable,createForm,Checkbox,RegisterForm,PasswordInput,VerificationCode,PermissionTree,RolePicker,UserPicker,Dialog,TreeSelect,AutoComplete,Space,DatePicker,DateTimePicker,DateRangePicker,Dropdown,Menu,ContextMenu,Menubar,Calendar,Transfer,Slider,Rate,Upload,Mentions,TagInput,Cascader,FormList,EditableText,Collapse,TimePicker } from './lib/index.js'
 `,
      resolveDir: process.cwd(),
    },
    format: 'iife',
    globalName: 'adminUI',
    bundle: true,
    write: false,
  })
  await page.setContent('<!doctype html><main></main>')
  await page.addStyleTag({ path: 'lib/style.css' })
  await page.addScriptTag({ content: outputFiles[0].text })
  await testPickerLayout(page)
  await testPickerUpdates(page)
  const checks = await testLiveState(page)
  console.log(checks, 'live state and form assertions OK')
  await testAccount(page)
  await testSettledForms(page)
  await checkChoiceFocus(page)
  await page.evaluate(async () => {
    const {
      mount,
      signal,
      nextTick,
      Field,
      Form,
      Input,
      InputNumber,
      Radio,
      CheckboxGroup,
      Sidebar,
      ResponsiveTable,
    } = adminUI
    const required = signal(true),
      active = signal('last'),
      error = signal('')
    const options = [
      { label: 'East', value: 'east' },
      { label: 'South', value: 'south' },
    ]
    const items = Array.from({ length: 20 }, (_, i) => ({
      value: String(i),
      label: 'Page ' + i,
      group: 'Orders',
    }))
    items.push({ value: 'last', label: 'Members', group: 'Admin' })
    const action = document.createElement('button')
    action.textContent = 'Inspect'
    let clicks = 0
    action.onclick = () => {
      clicks++
    }
    const editor = document.createElement('input')
    editor.value = 'BingoX'
    editor.style.width = '72px'
    const submissions = []
    const dispose = mount(
      () => [
        Form({
          onSubmit: (data) => submissions.push(data.getAll('sites')),
          children: [
            Field({
              label: 'Sites',
              get required() {
                return required.value
              },
              get error() {
                return error.value
              },
              help: 'At least one',
              children: CheckboxGroup({ name: 'sites', options }),
            }),
            Field({
              label: 'Role',
              children: Radio({
                name: 'role',
                options: [
                  { value: 'admin', label: 'Administrator' },
                  { value: 'user', label: 'Sales' },
                ],
              }),
            }),
            Field({ label: 'Name', children: Input({ name: 'name' }) }),
            Field({
              label: 'Stock',
              children: InputNumber({ name: 'stock', defaultValue: 5, suffix: 'units' }),
            }),
          ],
        }),
        Sidebar({
          items,
          breakpoint: 0,
          collapsibleGroups: true,
          get value() {
            return active.value
          },
          onUpdateValue: (v) => {
            active.value = v
          },
        }),
        ResponsiveTable({
          caption: 'Members',
          columns: ['Name', 'Internal', 'Action', 'Notes'],
          hiddenColumns: [1],
          rows: [['Alice', 'Secret', action, editor]],
        }),
      ],
      document.querySelector('main'),
    )
    await nextTick()
    const panel = document.querySelector('.bx-responsive-table')
    const nav = document.querySelector('.bx-sidebar')
    Object.assign(nav.style, { maxHeight: '160px', overflowY: 'auto' })
    Object.assign(panel.style, { width: '800px' })
    window.probe = {
      required,
      error,
      active,
      dispose,
      submissions,
      action,
      panel,
      editor,
      clicks: () => clicks,
    }
  })
  for (const width of [158, 216, 714]) {
    const fits = await page.locator('.bx-number').evaluate((box, w) => {
      box.style.width = w + 'px'
      const unit = box.querySelector('small')
      const text = document.createRange()
      text.selectNodeContents(unit)
      return (
        text.getClientRects().length === 1 &&
        unit.scrollWidth <= unit.clientWidth + 1 &&
        box.scrollWidth <= box.clientWidth + 1
      )
    }, width)
    assert.ok(fits, 'InputNumber suffix must fit on one line at ' + width)
  }
  const east = page.getByRole('checkbox', { name: 'East', exact: true })
  const south = page.getByRole('checkbox', { name: 'South', exact: true })
  const form = page.locator('form')
  const submit = () => form.evaluate((el) => el.requestSubmit())
  assert.equal(await east.count(), 1)
  assert.equal(await page.getByRole('group', { name: 'Sites', exact: true }).count(), 1)
  await page.locator('.bx-field-heading > label').first().click()
  assert.equal(await east.isChecked(), false)
  assert.equal(
    await east.evaluate((el) => getComputedStyle(el.nextElementSibling).color),
    'rgba(0, 0, 0, 0)',
  )
  await page.locator('.bx-field-heading > label').nth(1).click()
  assert.equal(await page.getByRole('radio', { name: 'Administrator' }).isChecked(), false)
  await page.locator('.bx-field-heading > label').nth(2).click()
  assert.ok(
    await page
      .getByRole('textbox', { name: 'Name' })
      .evaluate((el) => document.activeElement === el),
  )
  await submit()
  await page.locator('.bx-form-error').waitFor()
  assert.deepEqual(await page.evaluate(() => probe.submissions), [])
  await south.check()
  await page.locator('.bx-form-error').waitFor({ state: 'hidden' })
  await submit()
  assert.deepEqual(await page.evaluate(() => probe.submissions), [['south']])
  await form.evaluate((el) => el.reset())
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[name=sites]')].every(
      (input) => !input.checked && !input.validity.valid,
    ),
  )
  await page.evaluate(() => {
    probe.required.value = false
    probe.error.value = 'Review'
  })
  await page.waitForFunction(() => document.querySelector('form').matches(':valid'))
  assert.equal(await page.locator('.bx-checks').getAttribute('aria-invalid'), 'true')
  assert.equal(await east.getAttribute('aria-invalid'), null)
  await page.evaluate(() => {
    probe.required.value = true
    probe.error.value = ''
  })
  await page.waitForFunction(() => document.querySelector('form').matches(':invalid'))
  await east.check()
  await submit()
  assert.deepEqual(await page.evaluate(() => probe.submissions), [['south'], ['east']])
  const inView = (value) =>
    page.waitForFunction((name) => {
      const nav = document.querySelector('.bx-sidebar'),
        active = nav.querySelector('[aria-current=page]')
      if (!active || active.getAttribute('aria-label') !== name) return false
      const row = active.getBoundingClientRect(),
        top = nav.getBoundingClientRect().top + nav.clientTop
      return row.top >= top - 1 && row.bottom <= top + nav.clientHeight + 1
    }, value)
  await inView('Members')
  await page.getByRole('button', { name: 'Admin', exact: true }).click()
  await page.getByRole('button', { name: 'Members', exact: true }).waitFor({ state: 'hidden' })
  const scroll = await page.evaluate(() => window.scrollY)
  await page.evaluate(() => {
    probe.active.value = '0'
  })
  await inView('Page 0')
  await page.evaluate(() => {
    probe.active.value = 'last'
  })
  await inView('Members')
  assert.equal(await page.evaluate(() => window.scrollY), scroll)
  const panel = page.locator('.bx-responsive-table')
  const button = panel.getByRole('button', { name: 'Inspect' })
  for (const width of [800, 480, 300, 800]) {
    await page.evaluate((w) => {
      probe.editor.focus()
      probe.editor.setSelectionRange(1, 4, 'backward')
      probe.panel.style.width = w + 'px'
    }, width)
    await panel.locator(width > 620 ? 'table' : '.bx-descriptions').waitFor()
    assert.deepEqual(
      await page.evaluate(() => [
        document.activeElement === probe.editor,
        probe.editor.selectionStart,
        probe.editor.selectionEnd,
        probe.editor.selectionDirection,
      ]),
      [true, 1, 4, 'backward'],
      'Focus and selection must follow the same cell at ' + width,
    )
    assert.doesNotMatch(await panel.innerText(), /Internal|Secret/)
    assert.match(await panel.innerText(), /Alice/)
    assert.ok(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    assert.ok(await button.evaluate((el) => el === probe.action))
    await button.focus()
    await page.evaluate(async (w) => {
      // A panel resize within the same layout must not remount a focused cell.
      probe.panel.style.width = w - 20 + 'px'
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    }, width)
    assert.ok(await button.evaluate((el) => el === document.activeElement))
    await button.click()
  }
  assert.equal(await page.evaluate(() => probe.clicks()), 4)
  await page.evaluate(() => probe.dispose())
  await page.evaluate(async () => {
    const { mount, nextTick, Form, InputNumber, Select, signal } = adminUI
    const drafts = [],
      updates = [],
      submissions = []
    const bounded = { min: 0, max: 10, step: 1, required: true }
    const options = [
      { value: '', label: 'All' },
      { value: 'east', label: 'East' },
    ]
    const controlled = signal(2)
    const dispose = mount(
      () =>
        Form({
          onSubmit: (data) => submissions.push(Object.fromEntries(data)),
          children: [
            InputNumber({
              ...bounded,
              defaultValue: 2,
              name: 'amount',
              onDraftChange: (d) => drafts.push(d),
              onUpdateValue: (n) => updates.push(n),
            }),
            InputNumber({
              ...bounded,
              get value() {
                return controlled.value
              },
              formatter: (n) => '$' + n,
              parser: (text) => Number(text.replace('$', '')),
              name: 'price',
            }),
            ...[false, true].map((virtual) =>
              Select({
                name: virtual ? 'virtual' : 'site',
                virtual,
                clearable: true,
                placeholder: 'Choose',
                options,
                defaultValue: 'east',
              }),
            ),
            Select({ name: 'optional', options: options.slice(1), placeholder: 'Choose' }),
          ],
        }),
      document.querySelector('main'),
    )
    window.probe = { dispose, drafts, updates, submissions, controlled }
    await nextTick()
  })
  const amount = page.locator('input[name=amount]')
  const price = page.locator('.bx-number input[type=text]')
  for (const [text, value, state] of [
    ['1.5', 1.5, 'invalid'],
    ['11', 11, 'invalid'],
    ['', null, 'empty'],
  ]) {
    await amount.fill(text)
    await amount.blur()
    assert.equal(await amount.inputValue(), text)
    await submit()
    assert.deepEqual(await page.evaluate(() => probe.drafts.at(-1)), { text, value, state })
  }
  assert.deepEqual(await page.evaluate(() => probe.updates), [])
  await amount.fill('4')
  await amount.locator('..').getByRole('button').last().click()
  assert.equal(await amount.inputValue(), '5')
  assert.deepEqual(await page.evaluate(() => probe.updates), [4, 5])
  await price.fill('$1.5')
  await price.blur()
  assert.equal(await price.inputValue(), '$1.5')
  await submit()
  assert.deepEqual(await page.evaluate(() => probe.submissions), [])
  await page.evaluate(() => {
    probe.controlled.value = 3
  })
  await page.waitForFunction(() => document.querySelector('form').matches(':valid'))
  await price.fill('$4')
  assert.equal(await price.inputValue(), '$3', 'Rejected edits must restore the controlled value')
  const combos = page.getByRole('combobox')
  for (const index of [0, 1]) {
    const trigger = combos.nth(index)
    await trigger.click()
    const all = page.getByRole('option', { name: 'All', exact: true })
    await all.click()
    assert.equal((await trigger.innerText()).trim(), 'All')
    await trigger.click()
    assert.equal(await all.getAttribute('aria-selected'), 'true')
    await page.keyboard.press('Escape')
  }
  assert.equal((await combos.last().innerText()).trim(), 'Choose')
  await submit()
  assert.deepEqual(await page.evaluate(() => probe.submissions), [
    { amount: '5', price: '3', site: '', virtual: '' },
  ])
  await price.fill('invalid')
  await form.evaluate((el) => el.reset())
  await page.waitForFunction(() => document.querySelector('form').matches(':valid'))
  assert.equal(await amount.inputValue(), '2')
  assert.equal(await price.inputValue(), '$3')
  assert.deepEqual(
    (await combos.allInnerTexts()).map((text) => text.trim()),
    ['East', 'East', 'Choose'],
  )
  await page.evaluate(() => probe.dispose())
}

// An immutable form draft often recreates every option after a keystroke.
async function checkChoiceFocus(page) {
  await page.evaluate(() => {
    const {
      mount,
      signal,
      CheckboxGroup,
      Radio,
      Segmented,
      ToggleGroup,
      Tree,
      ConfigProvider,
      Form,
      Input,
    } = adminUI
    const locale = signal('en')
    const draft = signal({ selected: [], suffix: '', disabled: false })
    const options = () =>
      ['a', 'b', 'b'].map((value) => ({
        value,
        label: value + draft.value.suffix,
        disabled: value === 'b' && draft.value.disabled,
      }))
    const props = {
      get options() {
        return options()
      },
      get value() {
        return draft.value.selected
      },
      onUpdateValue(selected) {
        draft.value = { ...draft.value, selected }
      },
    }
    const single = {
      name: 'role',
      get options() {
        return options()
      },
      get value() {
        return props.value[0] ?? ''
      },
      onUpdateValue(value) {
        props.onUpdateValue([value])
      },
    }
    const dispose = mount(
      () => [
        CheckboxGroup(props),
        Radio(single),
        Segmented(single),
        ToggleGroup(props),
        Tree({
          multiple: true,
          get nodes() {
            return options()
          },
          get checkedKeys() {
            return props.value
          },
          onCheckedChange: props.onUpdateValue,
        }),
        ConfigProvider({
          get locale() {
            return locale.value
          },
          get children() {
            return Form({
              children: Input({
                name: 'code',
                inputMode: 'numeric',
                pattern: '[0-9]+',
                minLength: 3,
                required: true,
              }),
            })
          },
        }),
      ],
      document.querySelector('main'),
    )
    window.probe = { dispose, locale, draft }
  })
  for (const selector of [
    '.bx-checks input',
    '.bx-radio input',
    '.bx-segmented input',
    '.bx-toggles button',
    '[role=treeitem]',
  ]) {
    const first = await page.locator(selector).first().elementHandle()
    await first.focus()
    await page.evaluate(async () => {
      const { draft } = probe
      draft.value = { selected: ['a'], suffix: ' updated', disabled: true }
      await adminUI.nextTick()
    })
    assert.ok(
      await first.evaluate((el) => el.isConnected && el === document.activeElement),
      selector,
    )
  }
  assert.equal(await page.locator('.bx-checks input').count(), 3)
  assert.equal(await page.locator('.bx-checks input').last().isDisabled(), true)
  assert.equal(await page.locator('.bx-radio input').first().isChecked(), true)
  assert.equal((await page.locator('.bx-checks label').first().innerText()).trim(), 'a updated')
  const input = page.locator('[name=code]')
  assert.deepEqual(await input.evaluate((el) => [el.inputMode, el.pattern, el.minLength]), [
    'numeric',
    '[0-9]+',
    3,
  ])
  await input.pressSequentially('12')
  await input.evaluate((el) => el.form.requestSubmit())
  const alert = page.locator('.bx-form-error')
  await alert.filter({ hasText: 'Enter at least 3 characters.' }).waitFor()
  const id = await alert.getAttribute('id')
  await page.evaluate(() => {
    probe.locale.value = 'zh-CN'
  })
  await alert.filter({ hasText: '请至少输入 3 个字符' }).waitFor()
  assert.equal(await input.getAttribute('aria-errormessage'), id)
  assert.ok(await input.evaluate((el) => el === document.activeElement))
  await input.pressSequentially('3')
  await alert.waitFor({ state: 'hidden' })
  await page.evaluate(() => probe.dispose())
}
