import assert from 'node:assert/strict'

export async function testAdditions(page, visit) {
  const open = async (name) => visit('components/' + name.toLowerCase())
  const sample = (name) => page.locator('[data-name="' + name + '"] .stage')
  const key = (k) => page.keyboard.press(k)
  const file = { name: 'sample.txt', mimeType: 'text/plain', buffer: Buffer.from('test') }
  const tests = {
    async TreeSelect() {
      const block = sample('TreeSelectChecks')
      await block.locator('.bx-date>.bx-btn').click()
      const root = block.getByRole('treeitem').first()
      assert.equal(await root.getAttribute('aria-checked'), 'mixed')
      await root.click()
      assert.match(await block.locator('output').textContent(), /dev/)
      await block.locator('.bx-branches input').fill('设计')
      assert.equal(await block.getByRole('treeitem').count(), 2)
      await key('Escape')
      assert.equal(await block.getByRole('tree').count(), 0)
      const single = sample('TreeSelect')
      await single.locator('.bx-date>.bx-btn').press('ArrowDown')
      await key('ArrowDown')
      await key('Enter')
      assert.match(await single.innerText(), /设计/)
    },
    async Tree() {
      const lazy = sample('TreeLoad')
      await lazy.getByRole('treeitem').click()
      await lazy.getByText('core', { exact: true }).waitFor()
      const order = sample('TreeOrder')
      await order.getByRole('treeitem').first().press('Alt+ArrowDown')
      assert.match(await order.locator('output').innerText(), /^Motion → UI/)
      if (page.context().browser()?.browserType().name() === 'chromium') {
        await order.evaluate((el) => el.scrollIntoView({ block: 'center' }))
        const items = order.getByRole('treeitem')
        const first = await items.first().boundingBox(),
          last = await items.last().boundingBox()
        await page.mouse.move(first.x + 12, first.y + 10)
        await page.mouse.down()
        await page.mouse.move(last.x + 12, last.y + 10, { steps: 9 })
        await page.mouse.up()
        assert.equal(await order.locator('output').innerText(), 'UI → Core → Motion')
      }
    },
    async DateRangePicker() {
      const range = sample('DateRangePicker')
      await range.locator('.bx-date>.bx-btn').click()
      const day = (n) => range.locator('button[aria-label="2026-06-' + n + '"]')
      await day(18).click()
      await day(12).hover()
      assert.equal(await range.locator('[data-range]').count(), 5)
      await day(12).click()
      assert.match(await range.innerText(), /2026-06-12.*2026-06-18/)
      await range.locator('.bx-clear-date').click()
      assert.doesNotMatch(await range.innerText(), /2026/)
    },
    async DateTimePicker() {
      const date = sample('DateTimePicker')
      await date.locator('.bx-date>.bx-btn').click()
      await date.locator('button[aria-label="2026-06-10"]').click()
      await date.getByRole('combobox').first().click()
      await date.getByRole('option', { name: '10', exact: true }).click()
      await date.locator('footer .bx-btn-primary').click()
      assert.match(await date.innerText(), /2026-06-10 10:30/)
    },
    async Field() {
      const field = sample('FieldError')
      await field.locator('label').click()
      assert.ok(await field.locator('input').evaluate((el) => el === document.activeElement))
      await field.locator('input').fill('BingoX')
      assert.equal(await field.locator('[role=alert]').innerText(), '')
    },
    async Form() {
      const linked = sample('FormLinked')
      await linked.locator('input[name=email]').fill('a@b')
      await linked.locator('.bx-rule-error').waitFor()
      await linked.locator('input[name=confirm]').fill('a@b')
      await linked.locator('.bx-rule-error').waitFor({ state: 'detached' })
      const asyncForm = sample('FormAsync')
      await asyncForm.locator('input').fill('admin')
      await asyncForm.locator('button').click()
      await asyncForm.locator('.bx-rule-error').waitFor()
      await asyncForm.locator('input').fill('reader')
      await asyncForm.locator('button').click()
      await asyncForm.getByText('reader', { exact: true }).waitFor()
      const dynamic = sample('FormDynamic')
      await dynamic.locator('input').fill('Amy')
      await dynamic.getByText('添加成员').click()
      assert.equal(await dynamic.locator('input').first().inputValue(), 'Amy')
      await dynamic.locator('input').last().fill('Lin')
      await dynamic.locator('[type=submit]').click()
      assert.equal(await dynamic.locator('output').innerText(), 'Amy · Lin')
    },
    async Mentions() {
      const block = sample('Mentions')
      await block.locator('textarea').fill('Hi @a')
      await block.getByRole('option').first().waitFor()
      await key('ArrowDown')
      await key('Enter')
      assert.equal(await block.locator('textarea').inputValue(), 'Hi @leo ')
    },
    async Upload() {
      const retry = sample('UploadRetry')
      await retry.locator('input').setInputFiles(file)
      await retry.getByText('重试').click()
      await retry.getByText('已完成').waitFor()
      const upload = sample('UploadProgress')
      await upload.locator('input').setInputFiles(file)
      await upload.locator('progress').waitFor()
      await upload.getByText('取消', { exact: true }).click()
      await upload.getByText('已取消').waitFor()
      const preview = sample('UploadPreview')
      await preview.locator('input').setInputFiles({
        name: 'sample.svg',
        mimeType: 'image/svg+xml',
        buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>'),
      })
      assert.match(await preview.locator('img').getAttribute('src'), /^blob:/)
      await preview.locator('button').click()
      assert.equal(await preview.locator('img').count(), 0)
    },
    async VirtualList() {
      const jump = sample('VirtualListJump')
      await jump.locator('button').click()
      await jump.locator('[aria-posinset="5000"]').waitFor()
      assert.ok((await jump.getByRole('listitem').count()) < 20)
    },
    async Select() {
      const block = sample('SelectVirtual')
      const field = block.getByRole('combobox')
      await field.click()
      await block.locator('[aria-posinset="5000"]').waitFor()
      assert.ok((await block.locator('option').count()) < 3)
      assert.ok((await block.getByRole('option').count()) < 25)
      await key('End')
      await block.locator('[aria-posinset="10000"]').waitFor()
      await key('Enter')
      assert.equal(await block.locator('select').inputValue(), '10000')
    },
    async Table() {
      const cols = sample('TableColumns')
      const grip = cols.getByRole('separator').first()
      await grip.press('ArrowRight')
      assert.equal(await grip.getAttribute('aria-valuenow'), '154')
      await cols.locator('.bx-switch').click()
      assert.equal(await cols.locator('th').count(), 3)
      const body = sample('TableVirtual')
      await body.locator('.bx-table').evaluate((el) => (el.scrollTop = el.scrollHeight))
      await body.locator('tr[aria-rowindex="10001"]').waitFor()
      assert.ok((await body.locator('tbody tr').count()) < 22)
      const server = sample('TableServer')
      await server.getByText('BX-1', { exact: true }).waitFor()
      await server.locator('.bx-pages button').getByText('2', { exact: true }).click()
      await server.getByText('BX-5', { exact: true }).waitFor()
    },
    async Menubar() {
      const group = sample('Menubar')
      await group.getByRole('menuitem').first().click()
      await group.getByRole('menu').waitFor()
      await key('ArrowRight')
      await group.getByText('复制', { exact: true }).waitFor()
      await key('Enter')
      assert.equal(await group.locator('output').innerText(), 'copy')
    },
    async ContextMenu() {
      const group = sample('ContextMenu')
      const target = group.locator('.bx-context')
      await target.click({ button: 'right' })
      await group.getByRole('menuitem').first().click()
      assert.equal(await group.locator('output').innerText(), 'open')
      await target.press('Shift+F10')
      await group.getByRole('menu').waitFor()
      await key('Escape')
      assert.ok(await target.evaluate((el) => el === document.activeElement))
    },
    async Sidebar() {
      const rail = sample('Sidebar')
      await rail.locator('.bx-sidebar>button').click()
      assert.equal(await rail.locator('.bx-sidebar[data-compact]').count(), 1)
      const group = sample('SidebarMobile')
      await group.locator('.bx-sidebar>button').click()
      await group.locator('dialog[open] nav button').last().click()
      assert.equal(await group.locator('output').innerText(), 'settings')
    },
    async HoverCard() {
      const group = sample('HoverCardAction')
      await group.locator('.bx-hover>button').focus()
      await group.getByRole('dialog').waitFor()
      await group.getByRole('dialog').getByRole('button').click()
      await group.getByText('已关注').waitFor()
      await key('Escape')
      await group.getByRole('dialog').waitFor({ state: 'hidden' })
    },
    async FloatButton() {
      const group = sample('FloatButtonGroup')
      await group.locator('.bx-floating>button').click()
      await group.locator('.bx-actions button').last().click()
      assert.equal(await group.locator('output').innerText(), 'folder')
    },
    async Tour() {
      const group = sample('Tour')
      await group.getByText('开始引导').click()
      const dialog = group.locator('dialog[open]')
      await dialog.waitFor()
      assert.ok((await dialog.locator('.bx-tour-target').boundingBox()).width > 30)
      await dialog.locator('.bx-btn-primary').click()
      assert.match(await dialog.innerText(), /分享项目/)
      await dialog.locator('.bx-btn-primary').click()
      await dialog.waitFor({ state: 'hidden' })
    },
    async QRCode() {
      const group = sample('QRCodeLive')
      const path = group.locator('svg[role=img] path')
      const old = await path.getAttribute('d')
      assert.ok(old.length > 200)
      await group.locator('input').fill('中文二维码')
      assert.notEqual(await path.getAttribute('d'), old)
    },
    async Masonry() {
      const group = sample('MasonrySpacing')
      const gap = () =>
        group.locator('.bx-masonry').evaluate((el) => getComputedStyle(el).columnGap)
      assert.equal(await gap(), '4px')
      await group.locator('.bx-switch').click()
      assert.equal(await gap(), '16px')
    },
    async ConfigProvider() {
      const group = sample('ConfigProviderLanguage')
      await group.locator('.bx-switch').click()
      assert.equal(await group.locator('.bx-config').getAttribute('lang'), 'en')
      assert.ok((await group.locator('.bx-select').boundingBox()).width >= 180)
      assert.equal(await group.getByRole('combobox').getAttribute('placeholder'), 'Select')
    },
  }
  for (const [name, run] of Object.entries(tests)) {
    await open(name)
    await run()
  }
}
