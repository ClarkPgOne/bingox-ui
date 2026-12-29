import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

export async function testPatterns(page, visit) {
  const sample = (name) => page.locator('[data-name="' + name + '"] .stage')
  const key = (k) => page.keyboard.press(k)
  const trigger = (group) => group.locator('.bx-date>.bx-btn')
  const day = (group, n) => group.locator('button[aria-label="2026-06-' + n + '"]')
  const bottom = (group) =>
    group.locator('.bx-virtual').evaluate((el) => (el.scrollTop = el.scrollHeight))
  const tests = {
    async TreeSelect() {
      const g = sample('TreeSelectStrict')
      await trigger(g).click()
      const items = g.getByRole('treeitem')
      assert.equal(await items.nth(0).getAttribute('aria-checked'), 'true')
      assert.equal(await items.nth(1).getAttribute('aria-checked'), 'false')
      await items.nth(1).click()
      assert.match(await g.locator('output').innerText(), /east.*sh/)
      await key('Escape')
      const limit = sample('TreeSelectLimit')
      await trigger(limit).click()
      assert.ok(await limit.getByRole('treeitem').last().isDisabled())
      assert.equal(await limit.getByRole('treeitem').last().getAttribute('aria-checked'), 'false')
      await key('Escape')
    },
    async DateRangePicker() {
      const g = sample('DateRangePickerConfirm')
      await trigger(g).click()
      await g.getByText('六月下旬').click()
      assert.match(await g.locator('output').innerText(), /06-01/)
      await g.locator('footer .bx-btn-primary').click()
      assert.match(await g.locator('output').innerText(), /06-21.*06-30/)
      const span = sample('DateRangePickerSpan')
      await trigger(span).click()
      await day(span, 12).click()
      assert.ok(await day(span, 18).isEnabled())
      assert.ok(await day(span, 19).isDisabled())
      await key('Escape')
    },
    async DateTimePicker() {
      const g = sample('DateTimePickerWorking')
      await trigger(g).click()
      assert.ok(await day(g, 13).isDisabled())
      await g.getByRole('combobox').first().click()
      await g.getByRole('option', { name: '08', exact: true }).click()
      assert.ok(await g.locator('footer .bx-btn-primary').isDisabled())
      await key('Escape')
    },
    async Mentions() {
      const g = sample('MentionsRemote')
      await g.locator('textarea').fill('Hi @al')
      await g.locator('textarea').fill('Hi @mi')
      await g.getByRole('option').filter({ hasText: 'Mia Wong' }).waitFor()
      await key('Enter')
      assert.equal(await g.locator('textarea').inputValue(), 'Hi @mia ')
      const flexible = sample('MentionsFlexible')
      await flexible.getByRole('button').click()
      assert.equal(await flexible.locator('textarea').inputValue(), '')
    },
    async Field() {
      const adaptive = sample('FieldResponsive')
      const rows = () =>
        adaptive.locator('.bx-field').evaluate((el) => {
          const label = el.querySelector('label').getBoundingClientRect()
          const input = el.querySelector('input').getBoundingClientRect()
          return label.bottom <= input.top
        })
      assert.equal(await rows(), false)
      await adaptive.locator('.bx-switch').click()
      assert.equal(await rows(), true)
      const g = sample('FieldExtra')
      await g.getByText('生成').click()
      assert.equal(await g.locator('input').inputValue(), 'BX-001')
      await g.locator('label').click()
      assert.ok(await g.locator('input').evaluate((el) => el === document.activeElement))
    },
    async VirtualList() {
      const g = sample('VirtualListAppend')
      await bottom(g)
      await g.getByText('40 / 100').waitFor()
      await bottom(g)
      await g.getByText('60 / 100').waitFor()
      const checks = sample('VirtualListChecks')
      await bottom(checks)
      await checks.locator('[aria-posinset="3000"] label').click()
      await checks.getByText('已选 3').waitFor()
      await checks.locator('.bx-virtual').evaluate((el) => (el.scrollTop = 0))
      await checks.locator('[aria-posinset="1"] label').waitFor()
      assert.ok(await checks.locator('[aria-posinset="1"] input').isChecked())
    },
    async ContextMenu() {
      const g = sample('ContextMenuNested')
      await g.locator('.bx-context').press('Shift+F10')
      await g.getByRole('menu').waitFor()
      await key('ArrowRight')
      await g.getByText('CSV', { exact: true }).waitFor()
      await key('ArrowLeft')
      assert.equal(await g.getByRole('menu').count(), 1)
      await key('ArrowRight')
      await g.getByText('CSV', { exact: true }).waitFor()
      await key('ArrowDown')
      await key('Enter')
      assert.equal(await g.locator('output').innerText(), 'json')
      const original = page.viewportSize()
      try {
        await page.setViewportSize({ width: 340, height: 745 })
        // The context menu intentionally closes on document scroll.
        await g.evaluate(async (el) => {
          el.scrollIntoView({ block: 'center', behavior: 'instant' })
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          )
        })
        await g.locator('.bx-context').click({ button: 'right' })
        const parent = g.locator('button[data-index][aria-haspopup="menu"]')
        await parent.click()
        await g.getByText('CSV', { exact: true }).waitFor()
        assert.equal(await parent.isVisible(), false)
        await g.locator('.bx-sub-back').click()
        await parent.waitFor()
        // Keep the pointer still past the 180 ms hover delay. Returning from a stacked
        // submenu must not reopen it or steal keyboard focus from the parent.
        await page.waitForTimeout(300)
        assert.equal(await parent.getAttribute('aria-expanded'), 'false')
        assert.ok(await parent.evaluate((el) => el === document.activeElement))
        await parent.click()
        await g.getByText('CSV', { exact: true }).waitFor()
        await key('ArrowLeft')
        await g.locator('button[data-index][aria-haspopup="menu"]:focus').waitFor()
        await key('Escape')
      } finally {
        await page.setViewportSize(original)
      }
    },
    async Menubar() {
      const g = sample('MenubarRadio')
      const btn = g.getByRole('menuitem')
      await btn.click()
      await g.getByText('125%', { exact: true }).click()
      await btn.click()
      const selected = g.locator('[role=menuitemradio][aria-checked=true]')
      assert.equal(await selected.innerText(), '125%')
      await key('Escape')
    },
    async Sidebar() {
      const g = sample('SidebarGroups')
      const group = g.locator('.bx-side-group').first()
      await group.click()
      assert.equal(await group.getAttribute('aria-expanded'), 'false')
      assert.equal(await g.getByText('项目').isVisible(), false)
      await group.click()
      assert.ok(await g.getByText('项目').isVisible())
    },
    async FloatButton() {
      const g = sample('FloatButtonControlled')
      await g.locator('.bx-switch').click()
      await g.locator('.bx-actions button').last().click()
      assert.equal(await g.locator('output').innerText(), 'file')
      assert.equal(await g.getByRole('switch').isChecked(), false)
    },
    async HoverCard() {
      const g = sample('HoverCardControlled')
      await g.locator('.bx-switch').click()
      await g.getByText('知道了').click()
      await g.getByRole('dialog').waitFor({ state: 'hidden' })
      assert.equal(await g.getByRole('switch').isChecked(), false)
    },
    async Tour() {
      const g = sample('TourResume')
      await g.getByText('开始引导').click()
      const dialog = g.locator('dialog[open]')
      await dialog.locator('.bx-btn-primary').click()
      await dialog.getByText('邀请成员').waitFor()
      await key('Escape')
      await dialog.waitFor({ state: 'hidden' })
      await g.getByText('继续引导').click()
      await dialog.getByText('邀请成员').waitFor()
      await dialog.locator('.bx-btn-primary').click()
      await g.getByText('开始引导').waitFor()
    },
    async QRCode() {
      const g = sample('QRCodeExpiry')
      await g.locator('.bx-qr-state button').click()
      assert.equal(await g.locator('.bx-qr-state').count(), 0)
      await g.getByText('模拟失效').click()
      await g.locator('.bx-qr-state').waitFor()
      const dl = sample('QRCodeDownload')
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        dl.getByRole('button').click(),
      ])
      assert.equal(file.suggestedFilename(), 'bingox-ui.svg')
      const svg = await readFile(await file.path(), 'utf8')
      assert.match(svg, /<svg[^>]+xmlns="http:\/\/www.w3.org\/2000\/svg"/)
      assert.ok(svg.includes('<path'))
    },
    async Masonry() {
      const heights = await sample('MasonryGallery')
        .locator('img')
        .evaluateAll((items) => items.map((item) => item.offsetHeight))
      assert.ok(new Set(heights).size > 1)
      const g = sample('MasonryAdd')
      await g.getByText('新增').click()
      assert.equal(await g.getByRole('listitem').count(), 7)
      await g.getByRole('listitem').last().locator('button').click()
      assert.equal(await g.getByRole('listitem').count(), 6)
    },
    async ConfigProvider() {
      const g = sample('ConfigProviderDirection')
      await g.locator('.bx-switch').click()
      assert.equal(await g.locator('.bx-config').getAttribute('dir'), 'rtl')
      const panel = sample('ConfigProviderOverlay')
      await panel.getByRole('combobox').click()
      const option = panel.getByRole('option').first()
      assert.equal(
        await option.evaluate((el) => el.closest('[data-bx-theme]').dataset.bxTheme),
        'dark',
      )
      await key('Escape')
    },
  }
  for (const [name, run] of Object.entries(tests)) {
    await visit('components/' + name.toLowerCase())
    assert.ok((await page.locator('.sample').count()) >= 8, name)
    await run()
  }
}
