import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { snippet } from '../src/site/snippet.ts'

const { groups } = JSON.parse(readFileSync('dist/blocks.json', 'utf8'))
const sources = JSON.parse(readFileSync('generated/blocks.json', 'utf8'))
const items = groups.flatMap((g) => g.items)
assert.equal(items.length, Object.keys(sources).length)
assert.ok(items.length >= 60)

export async function testBlocks(page, visit) {
  const section = (slug) => page.locator('[data-block="' + slug + '"]')
  const demo = (slug) => section(slug).locator('.block-live')
  const open = async (slug) => {
    await page.evaluate((slug) => (location.hash = '#/blocks/' + slug), slug)
    await section(slug).locator('.block-actions button:enabled').first().waitFor()
  }
  await visit('blocks')
  const orders = demo('orders')
  await orders.locator('input').first().fill('Starter')
  await page.waitForFunction(
    () => document.querySelectorAll('[data-block=orders] tbody tr').length === 1,
  )
  await section('orders').locator('.block-intro button').first().click()
  assert.match(await section('orders').locator('pre').innerText(), /OrdersBlockExample/)
  await section('orders').locator('.block-actions button').last().click()
  assert.equal(await orders.locator('input').first().inputValue(), '')
  const search = page.locator('.block-search input')
  await search.fill('missing_block_0000')
  await page.locator('.blocks-page .bx-empty').waitFor()
  await search.fill('购物车')
  await section('cart').locator('h2 a').click()
  await section('cart').locator('.block-notes').waitFor()
  assert.ok(page.url().endsWith('#/blocks/cart'))
  const qty = demo('cart').locator('input[type=number]').first()
  await qty.fill('')
  await qty.pressSequentially('10')
  assert.equal(await qty.inputValue(), '10')
  assert.match(await demo('cart').innerText(), /518/)
  await page.locator('.site-search').click()
  await page.fill('.finder input', '审批详情')
  await page.locator('.matches button').filter({ hasText: '业务区块' }).first().click()
  const approval = demo('approval')
  await approval.locator('textarea').fill('请附发票')
  await approval.getByText('退回修改', { exact: true }).click()
  assert.match(await approval.innerText(), /请附发票/)
  await open('expense')
  const expense = demo('expense')
  await expense.getByText('添加明细').click()
  const description = expense.locator('input[type=text]').last()
  await description.pressSequentially('taxi')
  assert.equal(await description.inputValue(), 'taxi')
  await open('comments')
  const comments = demo('comments')
  await comments.getByText('回复', { exact: true }).click()
  await comments.locator('textarea').fill('Done')
  await comments.getByText('发送回复').click()
  assert.match(await comments.innerText(), /Done/)
  const viewport = page.viewportSize()
  try {
    for (const lang of ['zh', 'en']) {
      if (lang === 'en') {
        await page.locator('.tools button[aria-label="切换到英文"]').click()
        await page.waitForSelector('html[lang=en]')
        await page.setViewportSize({ width: 360, height: 780 })
      }
      for (const group of groups) {
        await page.evaluate((id) => (location.hash = '#/blocks/category/' + id), group.id)
        await section(group.items[0].slug)
          .locator('.block-actions button:enabled')
          .first()
          .waitFor()
        assert.equal(await page.locator('.block-demo').count(), group.items.length)
        const summaries = await page.locator('.block-demo').evaluateAll((nodes) =>
          nodes.map((el) => {
            const live = el.querySelector('.block-live')
            return [
              el.dataset.block,
              el.querySelector('h2').textContent.trim(),
              live.scrollWidth <= live.clientWidth + 1,
              Boolean(live.querySelector('input, textarea, button')),
            ]
          }),
        )
        assert.deepEqual(
          summaries,
          group.items.map((b) => [b.slug, b[lang], true, true]),
        )
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      }
      await open('kanban')
      const board = section('kanban')
      await board.locator('.block-actions button').first().click()
      assert.equal(await board.locator('pre').textContent(), snippet(sources.KanbanBlock, lang))
    }
  } finally {
    await page.setViewportSize(viewport)
    if (await page.locator('html[lang=en]').count())
      await page.locator('.tools button[aria-label="Switch to Chinese"]').click()
  }
}
