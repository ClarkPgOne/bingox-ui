import assert from 'node:assert/strict'

// Exercise the installed CSS without the docs site's demo widths or Admin's filter rules.
export async function testPickerLayout(page) {
  const viewport = page.viewportSize()
  await page.setViewportSize({ width: 960, height: 740 })
  await page.evaluate(() => {
    const {
      mount, signal, Form, Field, UserPicker, RolePicker, Select, Space,
      TreeSelect, AutoComplete, Dialog,
    } = adminUI
    const modal = signal(false)
    window.showPickers = () => {
      modal.value = true
    }
    const options = [
      { value: 'alex', label: 'Alex Rivera' },
      { value: 'ops', label: 'InternationalOperationsAndWarehouseManagement' },
    ]
    const user = () => UserPicker({ options, name: 'creator', all: 'All creators', searchable: false })
    const roles = () => RolePicker({ options })
    window.disposePickers = mount(
      () => [
        Form({ layout: 'inline', children: [user(), roles(), UserPicker({ options })] }),
        Space({
          children: [
            user(),
            roles(),
            Select({ options, multiple: true, clearable: true, defaultValue: ['ops'] }),
          ],
        }),
        Form({
          layout: 'inline',
          children: [
            Field({ label: 'Creator', children: user() }),
            Field({ label: 'Roles', children: roles() }),
          ],
        }),
        Form({ children: [user(), roles(), RolePicker({ options, display: 'checkbox' })] }),
        Form({
          children: [
            user(),
            AutoComplete({ items: options.map((o) => o.label) }),
            TreeSelect({ nodes: options }),
            Select({ options, virtual: true }),
          ],
        }),
        Dialog({
          title: 'Assign',
          get open() {
            return modal.value
          },
          onUpdateOpen: (v) => (modal.value = v),
          children: Form({ layout: 'inline', children: [user(), roles()] }),
        }),
      ],
      document.querySelector('main'),
    )
  })
  const forms = page.locator('main > form')
  const inline = forms.first()
  const menu = page.locator('.bx-select-panel:visible')
  const escape = async () => {
    await page.keyboard.press('Escape')
    await menu.waitFor({ state: 'hidden' })
  }
  const assertFits = async (root) => {
    assert.ok(await root.evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
  }
  try {
    const space = page.locator('main > .bx-space')
    const custom = space.locator(':scope > .bx-select')
    await custom.evaluate((el) => (el.style.width = 'auto'))
    for (const row of [inline, space, forms.nth(1)]) {
      const boxes = await row.locator('.bx-select-field').evaluateAll((fields) =>
        fields.map((e) => [e.offsetWidth, e.getBoundingClientRect().top, e.offsetHeight]),
      )
      assert.ok(boxes.length >= 2)
      for (const [width, top, height] of boxes) {
        assert.ok(width >= 150 && top === boxes[0][1] && height === 38, JSON.stringify(boxes))
      }
    }

    const clear = custom.locator('.bx-select-clear')
    const chip = custom.locator('.bx-select-chip')
    const tagBox = await chip.boundingBox()
    assert.ok(tagBox.x + tagBox.width < (await clear.boundingBox()).x)
    await clear.click()
    assert.equal(await chip.count(), 0)
    const creator = inline.getByRole('combobox').first()
    await creator.click()
    await menu.getByRole('option', { name: 'Alex Rivera' }).click()
    assert.equal(await inline.evaluate((el) => new FormData(el).get('creator')), 'alex')
    await inline.evaluate((el) => el.reset())
    await creator.getByText('All creators').waitFor()
    const role = inline.locator('.bx-role-picker')
    const before = await role.boundingBox()
    await role.getByRole('combobox').click()
    const option = menu.getByRole('option').last()
    await assertFits(option.locator('span').first())
    await option.click()
    await escape()
    const tag = role.locator('.bx-select-chip')
    await tag.waitFor()
    assert.equal((await role.boundingBox()).width, before.width)
    assert.equal((await role.boundingBox()).height, before.height)
    await tag.getByRole('button').click()
    assert.equal(await tag.count(), 0)

    const stack = forms.nth(2)
    await stack.evaluate((e) => (e.style.width = '145px'))
    for (const field of await stack.locator('.bx-select-field').all()) {
      assert.equal((await field.boundingBox()).width, 145)
    }
    await assertFits(stack)
    await page.setViewportSize({ width: 320, height: 640 })
    await assertFits(inline)
    const compact = forms.last()
    await compact.evaluate((e) => (e.style.cssText = 'width:96px;margin-inline-start:auto'))
    for (const trigger of await compact.getByRole('combobox').all()) {
      await trigger.click()
      await menu.waitFor()
      const box = await menu.boundingBox()
      assert.ok(box.width >= 128 && box.x + box.width <= 313, JSON.stringify(box))
      if ((await menu.getAttribute('data-virtual')) !== null) {
        assert.equal((await menu.getByRole('option').last().boundingBox()).height, 34)
      } else {
        await assertFits(menu)
      }
      await escape()
    }
    await compact.locator('.bx-tree-select > button').first().click()
    const tree = compact.locator('.bx-tree-panel')
    await tree.waitFor()
    assert.equal((await tree.boundingBox()).width, 248)
    await compact.evaluate((e) => (e.style.width = '280px'))
    await page.waitForFunction(() => document.querySelector('.bx-tree-panel')?.offsetWidth === 280)
    await page.keyboard.press('Escape')
    await tree.waitFor({ state: 'hidden' })

    await page.evaluate(() => showPickers())
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await assertFits(dialog)
    for (const trigger of await dialog.getByRole('combobox').all()) {
      await trigger.click()
      await menu.waitFor()
      assert.ok(await menu.evaluate((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 150 && r.top >= 0 && r.bottom <= innerHeight &&
          el.contains(document.elementFromPoint(r.left + 16, r.top + 16))
      }))
      await escape()
      assert.ok(await dialog.isVisible())
    }
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
  } finally {
    await page.evaluate(() => {
      disposePickers()
      delete window.disposePickers
      delete window.showPickers
    })
    await page.setViewportSize(viewport)
  }
}
