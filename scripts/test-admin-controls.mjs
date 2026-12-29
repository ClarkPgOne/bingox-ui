import assert from 'node:assert/strict'
import { build } from 'esbuild'

// Exercise compiled exports, not the documentation site's own controls.
export async function testAdminControls(page) {
  const { outputFiles } = await build({
    stdin: {
      contents: `
   export { mount,signal,nextTick } from 'bingox'
   export { Field,Form,Input,Radio,CheckboxGroup,Sidebar,ResponsiveTable } from './lib/index.js'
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
  await page.evaluate(async () => {
    const {
      mount,
      signal,
      nextTick,
      Field,
      Form,
      Input,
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
          columns: ['Name', 'Internal', 'Action'],
          hiddenColumns: [1],
          rows: [['Alice', 'Secret', action]],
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
      clicks: () => clicks,
    }
  })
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
      probe.panel.style.width = w + 'px'
    }, width)
    await panel.locator(width > 620 ? 'table' : '.bx-descriptions').waitFor()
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
}
