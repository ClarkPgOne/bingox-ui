import assert from 'node:assert/strict'

export async function testOverview(page, components) {
  const find = (s) => page.locator(s)
  const click = (s) => find(s).first().click()
  const key = (key) => page.keyboard.press(key)
  const checkCards = async (prefix = '') => {
    const cards = await find('.tile').evaluateAll((nodes) =>
      nodes.map((tile) => {
        const demo = tile.querySelector('.mini')
        const link = tile.querySelector('.tile-link')
        const box = tile.getBoundingClientRect()
        const preview = demo.firstElementChild.getBoundingClientRect()
        return [
          demo.id.slice(8),
          link.pathname,
          parseInt(link.querySelector('small').textContent),
          !!link.querySelector('p').textContent.trim(),
          demo.firstElementChild.childElementCount > 0,
          preview.width > 0 &&
            preview.height > 0 &&
            preview.left >= box.left - 1 &&
            preview.right <= box.right + 1 &&
            demo.scrollWidth <= demo.clientWidth + 1 &&
            tile.scrollWidth <= tile.clientWidth + 1,
        ]
      }),
    )
    const map = new Map(cards.map(([name, ...values]) => [name, values]))
    assert.equal(map.size, components.length)
    for (const item of components)
      assert.deepEqual(
        map.get(item.name),
        [prefix + '/components/' + item.name.toLowerCase() + '/', item.variants.length + 1, true, true, true],
        item.name,
      )
  }
  await checkCards()
  const start = page.url()
  await click('.mini-Button .preview-heart')
  assert.equal(await find('.preview-heart').getAttribute('aria-pressed'), 'true')
  await click('.mini-Input .bx-input button')
  assert.equal(await find('.mini-Input input').inputValue(), '')
  await find('.mini-Input input').fill('Retained')
  await click('.mini-Segmented label:last-child')
  await find('.preview-view[data-view=grid]').waitFor()
  await click('.mini-Dropdown .bx-dropdown>button')
  await find('.mini-Dropdown .bx-dropdown-panel').getByText('CSV').click()
  assert.equal(await find('.mini-Dropdown output').innerText(), 'report.csv')
  await click('.mini-Grid label:first-child')
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector('.mini-Grid .bx-grid')).gridTemplateColumns.split(' ')
        .length === 2,
  )
  await click('.mini-Flex label:last-child')
  assert.equal(
    await find('.mini-Flex .bx-flex').evaluate((el) => getComputedStyle(el).justifyContent),
    'end',
  )
  await find('.mini-Space input').press('End')
  assert.equal(
    await find('.mini-Space .bx-space').evaluate((el) => getComputedStyle(el).gap),
    '52px',
  )
  await click('.mini-InputNumber button:last-child')
  assert.match(await find('.mini-InputNumber output').innerText(), /48\.00/)
  await click('.mini-DatePicker .bx-date>.bx-btn')
  await find('.mini-DatePicker .bx-date-panel').waitFor()
  await click('.mini-DatePicker button[aria-label="2027-03-17"]')
  assert.match(await find('.mini-DatePicker .bx-date>.bx-btn').innerText(), /2027-03-17/)
  await click('.mini-Dialog .preview-scene')
  const dialog = find('.mini-Dialog dialog[open]')
  await dialog.locator('input').fill('Core')
  await dialog.locator('[type=submit]').click()
  await dialog.waitFor({ state: 'hidden' })
  assert.match(await find('.mini-Dialog .preview-scene').textContent(), /Core/)
  await click('.mini-Drawer .preview-scene')
  await click('.mini-Drawer dialog[open] input')
  await key('Escape')
  await find('.mini-Drawer dialog[open]').waitFor({ state: 'hidden' })
  assert.equal(await find('.mini-Drawer i[data-on=true]').count(), 0)
  await click('.mini-Popconfirm .preview-bubble .bx-btn-primary')
  await find('.mini-Popconfirm').getByText('撤销归档').click()
  await click('.mini-Popconfirm .preview-bubble .bx-btn-default')
  await click('.mini-Popconfirm .bx-balloon>button')
  await find('.mini-Popconfirm .bx-confirm').waitFor()
  await key('Escape')
  await click('.mini-Popover .preview-bubble button')
  await click('.mini-Popover .bx-balloon>button')
  await find('.mini-Popover .bx-popover').waitFor()
  await key('Escape')
  await find('.mini-Tooltip button').focus()
  await find('.mini-Tooltip [role=tooltip]').waitFor()
  assert.equal(await find('.preview-tip').count(), 0)
  await key('Escape')
  await click('.mini-Image .bx-image>button')
  await find('.mini-Image dialog[open]').waitFor()
  await key('Escape')
  await find('.mini-Image dialog[open]').waitFor({ state: 'hidden' })
  await click('.mini-Countdown .bx-btn-soft')
  await page.waitForFunction(() =>
    document.querySelector('.mini-Countdown .bx-countdown').textContent.includes('59'),
  )
  await click('.mini-Countdown .bx-btn-soft')
  await click('.mini-Countdown [aria-label="重置倒计时"]')
  assert.match(await find('.mini-Countdown .bx-countdown').innerText(), /01\s*:\s*00/)
  assert.equal(page.url(), start)
  const timerTile = find('.tile:has(.mini-Countdown)')
  await timerTile.evaluate((el) => el.scrollIntoView({ block: 'start' }))
  const checkPosition = async () => {
    const filters = await find('.filters').boundingBox()
    const first = await timerTile.boundingBox()
    const delta = first.y - filters.y - filters.height
    assert.ok(delta >= -1 && delta < 12, 'Component moved when switching views: ' + delta)
  }
  await click('.views button:last-child')
  await find('.rows').waitFor()
  await checkPosition()
  assert.equal(await find('.mini-Input input').inputValue(), 'Retained')
  await click('.views button:first-child')
  await find('.rows').waitFor({ state: 'detached' })
  await checkPosition()
  await page.setViewportSize({ width: 360, height: 780 })
  await checkCards()
  await click('.views button:last-child')
  await click('.tile:has(.mini-Switch) .mini-toggle')
  await find('.mini-Switch').waitFor()
  assert.equal(await find('.mini:visible').count(), 1)
  await click('.views button:first-child')
  await click('.tools [aria-label="切换到英文"]')
  await page.waitForSelector('html[lang="en"]')
  await checkCards('/en')
  assert.match(await find('.tile:has(.mini-Grid) p').innerText(), /six items/)
  await click('.tools [aria-label="Switch to Chinese"]')
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.waitForSelector('html[lang="zh-CN"]')
}
