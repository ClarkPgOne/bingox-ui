import assert from 'node:assert/strict'

// Use the stage so assertions cannot accidentally match a heading or a TSX sample.
export async function testMore(page, visit) {
  const sample = (name) => page.locator('[data-name="' + name + '"] .stage')
  const toggle = (name) => sample(name).locator('.bx-switch').click()
  const key = (k) => page.keyboard.press(k)
  const tests = {
    async Typography() {
      const box = sample('TypographyExpand')
      const text = box.locator('.bx-type')
      const height = await text.evaluate((el) => el.getBoundingClientRect().height)
      await box.locator('button').click()
      assert.ok((await text.evaluate((el) => el.getBoundingClientRect().height)) > height)
      await box.locator('button').click()
      assert.equal(await text.evaluate((el) => el.getBoundingClientRect().height), height)
    },
    async Grid() {
      const count = () =>
        sample('GridFit')
          .locator('.bx-grid')
          .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
      assert.ok((await count()) > 1)
      await toggle('GridFit')
      assert.equal(await count(), 1)
    },
    async Flex() {
      await toggle('FlexColumn')
      assert.equal(
        await sample('FlexColumn')
          .locator('.bx-flex')
          .evaluate((e) => getComputedStyle(e).flexDirection),
        'column',
      )
    },
    async Textarea() {
      const area = sample('TextareaGrow').locator('textarea')
      const initial = await area.evaluate((el) => el.clientHeight)
      await area.fill('A\nB\nC\nD\nE\nF')
      assert.ok((await area.evaluate((el) => el.clientHeight)) > initial)
      await area.clear()
      assert.equal(await area.evaluate((el) => el.clientHeight), initial)
      const template = sample('TextareaTemplate')
      await template.locator('button').first().click()
      assert.equal(await template.locator('textarea').inputValue(), '问题描述\n复现步骤\n')
      assert.ok(await sample('TextareaReadonly').locator('textarea[readonly]').count())
    },
    async Slider() {
      const first = sample('SliderVertical').locator('[aria-orientation="vertical"]').first()
      await first.press('ArrowUp')
      assert.equal(await first.inputValue(), '36')
      const direction = () =>
        sample('SliderReverse')
          .locator('input[type=range]')
          .evaluate((el) => getComputedStyle(el).direction)
      assert.equal(await direction(), 'rtl')
      await toggle('SliderReverse')
      assert.equal(await direction(), 'ltr')
    },
    async CheckboxGroup() {
      const box = sample('CheckboxGroupLimit')
      const options = box.locator('input[type=checkbox]')
      await box.getByText('UI', { exact: true }).click()
      assert.ok(await options.last().isDisabled())
      await box.getByText('Core', { exact: true }).click()
      assert.ok(await options.last().isEnabled())
    },
    async DatePicker() {
      const box = sample('DatePickerWeekdays')
      const button = box.locator('.bx-date > .bx-btn')
      await button.click()
      await box.locator('[aria-label="2026-06-12"]:focus').waitFor()
      await key('ArrowRight')
      await box.locator('[aria-label="2026-06-15"]:focus').waitFor()
      await key('Enter')
      assert.match(await button.innerText(), /2026-06-15/)
    },
    async Cascader() {
      const box = sample('CascaderClear')
      const clear = box.locator('.bx-select-clear')
      await clear.last().click()
      assert.equal(await box.locator('output').innerText(), 'ui')
      await clear.click()
      assert.equal(await box.locator('output').innerText(), '—')
    },
    async TagInput() {
      const box = sample('TagInputPaste')
      await box.locator('input:not([type=hidden])').evaluate((input) => {
        const paste = new Event('paste', { bubbles: true, cancelable: true })
        Object.defineProperty(paste, 'clipboardData', {
          value: { getData: () => 'UI, Core，UI\nMotion' },
        })
        input.dispatchEvent(paste)
      })
      assert.deepEqual(await box.locator('.bx-select-chip > span').allTextContents(), [
        'UI',
        'Core',
        'Motion',
      ])
    },
    async Avatar() {
      const avatar = sample('AvatarFailed').locator('.bx-avatar')
      await sample('AvatarFailed').getByText('JO', { exact: true }).waitFor()
      await toggle('AvatarFailed')
      await avatar.locator('img').waitFor()
    },
    async Badge() {
      const zero = sample('BadgeZero').locator('sup')
      assert.equal(await zero.innerText(), '0')
      await toggle('BadgeZero')
      assert.equal(await zero.count(), 0)
    },
    async CodeBlock() {
      const box = sample('CodeBlockFocus')
      const line = box.locator('[data-highlight]')
      assert.match(await line.innerText(), /color/)
      await box.locator('input[type=range]').press('ArrowRight')
      assert.match(await line.innerText(), /radius/)
    },
    async Carousel() {
      const box = sample('CarouselAuto')
      await toggle('CarouselAuto')
      const content = box.locator('.bx-carousel [aria-live]')
      assert.equal(await content.getAttribute('aria-live'), 'off')
      await box.locator('.bx-carousel').hover()
      assert.equal(await content.getAttribute('aria-live'), 'polite')
      await page.mouse.move(5, 5)
      if (!(await page.evaluate(() => matchMedia('(prefers-reduced-motion:reduce)').matches))) {
        await content.filter({ hasText: 'UI' }).waitFor({ timeout: 5000 })
      }
      await toggle('CarouselAuto')
      assert.equal(await content.getAttribute('aria-live'), 'polite')
    },
    async Progress() {
      const box = sample('ProgressTotal')
      const progress = box.getByRole('progressbar')
      assert.equal(await progress.getAttribute('aria-valuenow'), '38')
      await box.locator('button').click()
      assert.equal(await progress.getAttribute('aria-valuenow'), '50')
      assert.equal(await progress.getAttribute('aria-valuetext'), '4 / 8')
    },
    async Dialog() {
      const box = sample('DialogGuard')
      const trigger = box.getByRole('button', { name: '编辑草稿' })
      const dialog = box.locator('dialog[open]')
      await trigger.click()
      await dialog.waitFor()
      await page.mouse.click(12, 140)
      assert.ok(await dialog.isVisible())
      await key('Escape')
      await dialog.waitFor({ state: 'hidden' })
      await toggle('DialogGuard')
      await trigger.click()
      await dialog.waitFor()
      await page.mouse.click(12, 140)
      await dialog.waitFor({ state: 'hidden' })
    },
    async Alert() {
      const banner = sample('AlertBanner').locator('.bx-alert')
      assert.ok(await banner.evaluate((el) => el.clientWidth >= el.parentElement.clientWidth - 1))
      const action = sample('AlertAction')
      await action.getByRole('button', { name: '模拟重连' }).click()
      assert.equal((await action.getByRole('status').innerText()).trim(), '已连接')
    },
    async Popconfirm() {
      const box = sample('PopconfirmCancel')
      await box.getByRole('button', { name: '发布', exact: true }).click()
      await box.getByRole('button', { name: '取消' }).click()
      assert.equal(await box.locator('output').innerText(), '已取消')
    },
    async Tabs() {
      const box = sample('TabsDisabled')
      await box.getByRole('tab').first().press('ArrowRight')
      assert.equal(await box.locator('[role=tab][aria-selected=true]').innerText(), 'Motion')
    },
    async Dropdown() {
      const box = sample('DropdownDisabled')
      // The popup closes when its anchor is off screen. Settle scrolling before keyboard input.
      const anchor = box.locator('.bx-dropdown > button')
      await anchor.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await anchor.press('ArrowDown')
      await box.locator('.bx-dropdown-panel button:focus').waitFor()
      await key('ArrowDown')
      assert.equal((await box.locator('button:focus').innerText()).trim(), 'SVG')
      await key('Enter')
      assert.equal((await box.locator('.bx-dropdown > button').innerText()).trim(), 'SVG')
      const other = sample('DropdownSelected')
      const trigger = other.locator('.bx-dropdown > button')
      await trigger.click()
      await other.getByRole('button', { name: 'Motion' }).click()
      await trigger.click()
      assert.equal((await other.locator('[aria-pressed=true]').innerText()).trim(), 'Motion')
      await key('Escape')
    },
    async Steps() {
      const box = sample('StepsStatus')
      assert.equal(await box.locator('.bx-steps').getAttribute('data-status'), 'error')
      await box.getByRole('button', { name: '重试' }).click()
      assert.equal(await box.locator('.bx-steps').getAttribute('data-status'), 'success')
    },
    async Anchor() {
      const panel = sample('AnchorPanel')
      await panel.getByRole('link', { name: 'UI' }).click()
      assert.ok(await panel.locator('#bx-guide-scroll').evaluate((e) => e.scrollTop >= 128))
      assert.equal(await panel.locator('[aria-current=location]').innerText(), 'UI')
      const track = sample('AnchorTracking')
      await track.locator('#bx-guide-track').evaluate((e) => {
        e.scrollTop = 190
      })
      await track.locator('output').filter({ hasText: 'UI' }).waitFor()
      assert.equal(await track.locator('[aria-current=location]').innerText(), 'UI')
    },
    async BackTop() {
      const box = sample('BackTopThreshold')
      const button = box.locator('.bx-backtop')
      assert.ok(await button.isDisabled())
      await box.locator('#bx-limit').evaluate((el) => {
        el.scrollTop = 135
      })
      await button.click()
      await page.waitForFunction(() => document.getElementById('bx-limit').scrollTop === 0)
      assert.ok(await button.isDisabled())
    },
    async Command() {
      const box = sample('CommandAlias')
      await box.locator('.bx-command > button').click()
      const input = box.getByRole('combobox')
      await input.fill('palette')
      await input.press('Enter')
      assert.equal(await box.locator('output').innerText(), '主题')
    },
  }
  for (const [name, run] of Object.entries(tests)) {
    await visit('components/' + name.toLowerCase())
    await run()
  }
}
