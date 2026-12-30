import assert from 'node:assert/strict'

export async function testReview(page, visit) {
  const stage = (name) => page.locator('[data-name="' + name + '"] .stage')
  const width = (control) => control.evaluate((el) => el.getBoundingClientRect().width)
  const feedback = (name) => stage(name).locator('output').textContent()

  const readStyle = (box) =>
    box.evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((animation) => animation.finished))
      const s = getComputedStyle(el)
      return {
        sides: [s.borderTopColor, s.borderRightColor, s.borderLeftColor],
        bottom: s.borderBottomColor,
        outline: s.outlineStyle,
        shadow: s.boxShadow,
        background: s.backgroundColor,
      }
    })

  // Picker focus moves into the panel. The trigger must stay underlined until it closes.
  for (const [route, demo] of [
    ['input', 'InputDemo1'],
    ['mentions', 'MentionsAppearance'],
    ['datepicker', 'DatePickerVariants'],
    ['daterangepicker', 'DateRangePickerAppearance'],
    ['datetimepicker', 'DateTimePickerAppearance'],
    ['treeselect', 'TreeSelectLooks'],
  ]) {
    await visit('components/' + route)
    const plain = stage(demo).locator(
      '.bx-input[data-variant="plain"], [data-variant="borderless"] > :is(.bx-btn, textarea)',
    )
    const target = route === 'input' ? plain.locator('input') : plain
    const checkLine = async (visible) => {
      const style = await readStyle(plain)
      const clear = 'rgba(0, 0, 0, 0)'
      assert.deepEqual(style.sides, [clear, clear, clear], demo)
      assert.equal(style.background, clear, demo)
      assert.equal(style.outline, 'none', demo)
      assert.equal(style.bottom !== clear, visible, demo)
      assert.ok(style.shadow === 'none' || style.shadow.includes('inset'), demo)
    }
    await target.hover()
    await checkLine(false)
    await target.click()
    await checkLine(true)
    await page.mouse.move(1, 1)
    if (await target.getAttribute('aria-haspopup')) {
      assert.equal(await target.getAttribute('aria-expanded'), 'true')
      await checkLine(true)
      await page.keyboard.press('Escape')
      assert.equal(await target.getAttribute('aria-expanded'), 'false')
    } else {
      await page.keyboard.press('Shift+Tab')
      await checkLine(false)
      await page.keyboard.press('Tab')
    }
    assert.ok(await target.evaluate((el) => el === document.activeElement), demo)
    await checkLine(true)
    await page.keyboard.press('Shift+Tab')
    await checkLine(false)
  }

  await visit('components/input')
  const invalid = stage('InputDemo7').locator('.bx-input[data-invalid]')
  const errorColor = (await readStyle(invalid)).bottom
  await invalid.hover()
  assert.equal((await readStyle(invalid)).bottom, errorColor)
  await invalid.locator('input').click()
  assert.equal((await readStyle(invalid)).bottom, errorColor)
  await invalid.locator('input').fill('BingoX')
  assert.notEqual(
    (await readStyle(stage('InputDemo7').locator('.bx-input').first())).bottom,
    errorColor,
  )

  // Switching between visible links must preserve the sidebar's scroll and collapsed groups.
  await visit('components/field')
  const sidebar = page.locator('.sidebar')
  const firstGroup = sidebar.locator('.group button').first()
  await firstGroup.click()
  const formList = sidebar.locator('a[href="#/components/formlist"]')
  await formList.evaluate((link) => link.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const scrollTop = await sidebar.evaluate((el) => el.scrollTop)
  assert.ok(scrollTop > 0)
  await formList.click()
  await page.locator('#content:focus .sample[data-name="FormListRowValidation"]').waitFor()
  assert.equal(await formList.getAttribute('aria-current'), 'page')
  assert.equal(await sidebar.evaluate((el) => el.scrollTop), scrollTop)
  assert.equal(await firstGroup.getAttribute('aria-expanded'), 'false')

  const row = stage('FormListRowValidation')
    .locator('.bx-formlist input:not([type=hidden])')
    .first()
  await row.click()
  await row.fill('invalid')
  const invalidRow = await readStyle(row)
  assert.equal(invalidRow.bottom, errorColor)
  assert.equal(invalidRow.outline, 'none')
  await row.fill('test@example.com')
  assert.notEqual((await readStyle(row)).bottom, errorColor)

  await visit('components/upload')
  const lock = stage('UploadLock')
  await lock.locator('.bx-switch input').click()
  const dropzone = lock.locator('.bx-upload label')
  assert.ok(await dropzone.locator('input').isDisabled())
  const disabledStyle = await readStyle(dropzone)
  await dropzone.hover()
  assert.deepEqual(await readStyle(dropzone), disabledStyle)

  await visit('components/treeselect')
  const tree = stage('TreeSelectLines')
  await tree.locator('.bx-date > button').click()
  const disabledNode = tree.locator('[role=treeitem][aria-disabled=true]')
  const nodeStyle = await readStyle(disabledNode)
  await disabledNode.hover()
  assert.deepEqual(await readStyle(disabledNode), nodeStyle)
  await page.keyboard.press('Escape')

  await visit('components/button')
  await stage('ButtonDemo1').getByText('危险').click()
  assert.equal(await feedback('ButtonDemo1'), 'variant="danger"')
  await stage('ButtonDemo2').getByText('新建项目').click()
  assert.match(await stage('ButtonDemo2').locator('.bx-btn').first().innerText(), /1$/)

  await visit('components/affix')
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    stage('AffixDemo2').getByText('导出清单').click(),
  ])
  assert.equal(file.suggestedFilename(), 'modules.txt')
  assert.equal(await file.failure(), null)

  await visit('components/menu')
  const project = stage('MenuDemo2')
  await project.getByText('Core', { exact: true }).click()
  assert.match(await project.locator('.bx-card').innerText(), /@bingox\/core/)
  assert.ok((await width(project.locator('.bx-card'))) > 120)
  const menu = stage('MenuDisabled')
  await menu.getByText('Core', { exact: true }).press('End')
  assert.equal(await menu.locator('.bx-menu button:focus').innerText(), 'UI')
  await menu.locator('.bx-switch').click()
  await menu.getByText('Motion', { exact: true }).click()
  assert.equal(await menu.locator('[aria-current]').innerText(), 'Motion')
  await menu.locator('.bx-switch').click()
  assert.equal(await menu.locator('[aria-current]').innerText(), 'Core')

  await visit('components/tabs')
  // Scrolling the strip is independent of selection. Activating a tab must reveal it
  // without moving the document, even with a narrow list or right-to-left layout.
  const strip = stage('TabsScrollingTabs')
  const list = strip.getByRole('tablist')
  const controls = strip.locator('.bx-tab-scroll')
  const labels = list.getByRole('tab')
  await controls.last().waitFor()
  await list.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  assert.equal(await list.evaluate((el) => getComputedStyle(el).scrollbarWidth), 'none')
  const first = await labels.first().innerText()
  const last = await labels.last().innerText()
  const active = list.locator('[aria-selected=true]')
  const visible = async (label) => {
    await page.waitForFunction((expected) => {
      const list = document.querySelector('[data-name="TabsScrollingTabs"] .stage [role="tablist"]')
      const tab = list.querySelector('[aria-selected=true]')
      const bounds = list.getBoundingClientRect()
      const box = tab.getBoundingClientRect()
      return (
        tab.textContent === expected && box.left >= bounds.left - 1 && box.right <= bounds.right + 1
      )
    }, label)
  }
  await visible(first)
  assert.ok(await controls.first().isDisabled())
  await controls.last().click()
  assert.ok(await controls.first().isEnabled())
  assert.equal(await active.innerText(), first)
  await controls.first().click()
  await visible(first)
  const top = await page.evaluate(() => window.scrollY)
  await labels.nth(9).evaluate((el) => el.click())
  await visible(await labels.nth(9).innerText())
  await page.keyboard.press('End')
  await visible(last)
  assert.ok(await controls.last().isDisabled())
  assert.equal(await page.evaluate(() => window.scrollY), top)
  await page.keyboard.press('Home')
  await visible(first)
  await strip.locator('.bx-tabs').evaluate((el) => {
    el.dir = 'rtl'
    el.style.width = '230px'
  })
  await labels.first().press('End')
  await visible(last)
  await strip.locator('.bx-tabs').evaluate((el) => {
    el.dir = 'ltr'
    el.style.width = ''
  })
  await visible(last)
  assert.equal(await stage('TabsDemo3').locator('.bx-tab-scroll').count(), 0)

  const tabs = stage('TabsDemo4')
  for (let n = 1; n <= 12; n++) await tabs.getByText('新增').click()
  await tabs.locator('.bx-tab-scroll').last().waitFor()
  await page.waitForFunction(() => {
    const stage = document.querySelector('[data-name="TabsDemo4"] .stage')
    const list = stage.querySelector('[role=tablist]')
    const active = list.querySelector('[aria-selected=true]')
    return (
      active.textContent === 'Tab 12' &&
      stage.scrollWidth <= stage.clientWidth + 1 &&
      active.getBoundingClientRect().right <= list.getBoundingClientRect().right + 1
    )
  })
  for (let n = 12; n > 1; n--) await tabs.locator('.bx-tab-remove').click()
  await tabs.locator('.bx-tab-scroll').last().waitFor({ state: 'detached' })
  await tabs.getByRole('tab').first().press('End')
  for (const label of ['Core', 'UI']) {
    await page.keyboard.press('Delete')
    assert.equal(await tabs.locator('[role=tab][aria-selected=true]:focus').innerText(), label)
  }
  await page.keyboard.press('Delete')
  assert.equal(await tabs.locator('button:focus').innerText(), '新增')

  await visit('components/dropdown')
  const split = stage('DropdownDemo2')
  const positions = await split
    .locator('.bx-btn')
    .evaluateAll((buttons) => buttons.map((b) => b.getBoundingClientRect().top))
  assert.equal(positions.length, 2)
  assert.ok(Math.abs(positions[0] - positions[1]) < 1)
  await split.getByText('PNG', { exact: true }).click()
  await split.getByText('SVG', { exact: true }).click()
  await split.getByText('生成文件名').click()
  assert.equal(await feedback('DropdownDemo2'), 'BingoX.svg')

  await visit('components/cascader')
  const paths = stage('CascaderDemo2')
  const choices = paths.getByRole('combobox')
  assert.ok((await width(choices.first())) >= 150)
  await choices.first().click()
  await paths.getByRole('option', { name: '浙江' }).click()
  assert.ok((await width(choices.last())) >= 100)
  await choices.last().click()
  await paths.getByRole('option', { name: '宁波' }).click()
  assert.equal(await feedback('CascaderDemo2'), 'zj / nb')

  await visit('components/form')
  const dynamic = stage('FormDynamic')
  await dynamic.getByText('添加成员').click()
  await dynamic.getByText('提交').click()
  await dynamic.getByRole('alert').waitFor()
  await dynamic.locator('button[aria-label=删除]').last().click()
  await dynamic.getByRole('alert').waitFor({ state: 'detached' })
  await dynamic.getByText('提交').click()
  assert.equal(await feedback('FormDynamic'), 'Alex')
  await dynamic.locator('input').fill('Sam')
  assert.equal(await feedback('FormDynamic'), '')
  const linked = stage('FormLinked')
  for (const field of await linked.locator('input').all()) await field.fill('team@example.com')
  await linked.locator('button').click()
  await linked.getByText('已保存').waitFor()
  await linked.locator('input').first().fill('invalid')
  await linked.getByText('两次输入不一致').waitFor()
  assert.equal(await linked.locator('button').innerText(), '保存')

  await visit('components/checkboxgroup')
  const checks = stage('CheckboxGroupSubmit')
  for (const item of await checks.locator('.bx-choice').all())
    if (await item.locator('input').isChecked()) await item.click()
  await checks.getByText('提交').click()
  await checks.getByText('请至少选择一项').waitFor()
  await checks.locator('.bx-choice').last().click()
  await checks.getByRole('alert').waitFor({ state: 'detached' })
  assert.equal(await checks.locator('[aria-invalid=true]').count(), 0)

  await visit('components/pininput')
  const pin = stage('PinInputSix').locator('input')
  await pin.focus()
  await pin.evaluate((el) => {
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', { value: { getData: () => '12 34-56' } })
    el.dispatchEvent(paste)
  })
  assert.equal(await pin.inputValue(), '123456')

  await visit('components/taginput')
  const tag = stage('TagInputSubmit').locator('input:not([type=hidden])')
  await tag.fill('UI')
  await stage('TagInputSubmit').getByText('提交').click()
  await stage('TagInputSubmit').getByText('请先按回车确认标签').waitFor()
  assert.equal(await feedback('TagInputSubmit'), '')
  await tag.dispatchEvent('keydown', { key: '，', bubbles: true, cancelable: true })
  await stage('TagInputSubmit').getByRole('alert').waitFor({ state: 'detached' })
  await tag.press('Enter')
  assert.equal(await feedback('TagInputSubmit'), 'Core, UI')

  await visit('components/treeselect')
  const cities = stage('TreeSelectForm')
  await cities.locator('[type=submit]').click()
  assert.equal(await feedback('TreeSelectForm'), 'sh, gz')
  await cities.locator('.bx-tree-select > .bx-btn').click()
  await cities.getByRole('treeitem').nth(1).click()
  assert.equal(await feedback('TreeSelectForm'), '')
  await page.keyboard.press('Escape')

  await visit('components/configprovider')
  const theme = page.locator('[data-name="ConfigProvider"] .sample-bar button').nth(1)
  const scope = stage('ConfigProvider')
  await theme.click()
  const fill = scope.locator('.bx-btn-primary')
  assert.equal(await fill.evaluate((b) => getComputedStyle(b).color), 'rgb(255, 255, 255)')
  await scope.getByText('预览').click()
  await scope.getByText('主题草稿').waitFor()
  await fill.click()
  await scope.getByText('已保存的主题').waitFor()
  await theme.click()
}
