import { testIcons } from './test-icons.mjs'
import { testWorkflows } from './test-workflows.mjs'
import { testModels } from './test-model.mjs'
import { testInteractions } from './test-interactions.mjs'
import { testReview } from './test-review.mjs'
import { testMore } from './test-more.mjs'
import { testAdminControls } from './test-admin-controls.mjs'
import { testPatterns } from './test-patterns.mjs'
import { testAdditions } from './test-additions.mjs'
import { testOverview } from './test-overview.mjs'
import { testExamples } from './test-examples.mjs'
import { testPagination } from './test-pagination.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium, firefox, webkit } from 'playwright'

const { components, version } = JSON.parse(await readFile('dist/components.json', 'utf8'))
assert.equal(components.length, 119)
const formCount = components.filter((item) => item.category === 'form').length
for (const item of components)
  assert.ok(item.variants.length >= 7, item.name + ' needs at least eight examples')
const shippedCss = await readFile('lib/style.css', 'utf8')
assert.equal(shippedCss, await readFile('src/ui/style.css', 'utf8'))
// Defaults in the separately installed package and the live editor must match.
async function checkTheme(page, mode) {
  const declarations = shippedCss.split("[data-bx-theme='" + mode + "'] {")[1].split('}')[0]
  const expected = Object.fromEntries(
    Array.from(declarations.matchAll(/(--bx-[\w-]+):\s*(#[a-f\d]{6}|\d+px);/g), (m) => [
      m[1],
      m[2],
    ]),
  )
  assert.ok(Object.keys(expected).length >= 12)
  const actual = await page.evaluate(
    (keys) =>
      Object.fromEntries(
        keys.map((key) => [
          key,
          getComputedStyle(document.documentElement).getPropertyValue(key).trim(),
        ]),
      ),
    Object.keys(expected),
  )
  assert.deepEqual(actual, expected)
}
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const base = server.resolvedUrls.local[0]
const engines =
  process.env.BROWSER === 'webkit'
    ? [webkit]
    : process.env.ALL_BROWSERS
      ? [chromium, firefox, webkit]
      : [chromium]
try {
  for (const engine of engines) {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
      const errors = []
      page.setDefaultTimeout(3500)
      page.on('pageerror', (error) => {
        errors.push(error.message)
        console.error(engine.name(), page.url(), error.stack || error.message)
      })
      await testAdminControls(page)
      const interactions = await testInteractions(page)
      console.log(engine.name(), interactions, 'state, callback and keyboard checks OK')
      await testModels(page)
      console.log(engine.name(), 'controlled fields, IME and native form reset OK')
      const click = (selector) => page.locator(selector).first().click()
      // Menus can overlap the code toolbar. The last row must stay visible and clickable.
      const checkPopup = async (popup) => {
        assert.ok(
          await popup.evaluate((el) => {
            const box = el.getBoundingClientRect()
            return (
              box.bottom <= innerHeight &&
              el.contains(document.elementFromPoint(box.x + box.width / 2, box.bottom - 12))
            )
          }),
        )
      }
      const visit = async (slug) => {
        const url = base + (slug ? slug + '/' : '')
        const response = await page.goto(url)
        // Firefox can revalidate cached HTML on a repeat visit. Verify an
        // uncached request to the same route still serves the full document.
        if (response.status() === 304) {
          const fresh = await page.request.get(url, { maxRedirects: 0 })
          assert.equal(fresh.status(), 200, slug)
          assert.match(fresh.headers()['content-type'], /text\/html/)
          await fresh.dispose()
        } else {
          assert.equal(response.status(), 200, slug)
        }
        await page.waitForSelector('main#content')
        await page.waitForFunction(
          (expected) => document.title.startsWith(expected),
          slug.split('/')[1]
            ? components.find((x) => x.name.toLowerCase() === slug.split('/')[1]).name
            : '',
        )
        if (slug.startsWith('components/')) {
          await page.locator('.sample').first().waitFor().catch((error) => {
            throw new Error('Missing interactive examples at ' + slug, { cause: error })
          })
        }
        await page.waitForTimeout(40)
      }
      const checkWidth = async () => {
        const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
        assert.ok(width[0] <= width[1], page.url() + ' overflow ' + width)
      }
      await page.goto(base)
      await page.waitForSelector('.tile')
      await page.evaluate(() => {
        localStorage.setItem('bxui:color', '#6845ed')
        localStorage.setItem('bxui:radius', '8')
      })
      await page.reload()
      const variable = (name) =>
        page.evaluate(
          (key) => getComputedStyle(document.documentElement).getPropertyValue(key).trim(),
          name,
        )
      assert.equal(await variable('--bx-primary'), '#1d5ecb')
      assert.equal(await variable('--bx-radius'), '6px')
      // Old visits wrote the default color even if the palette had never been opened.
      await page.evaluate(() => {
        localStorage.setItem('bxui:color', '#d63a0e')
        localStorage.removeItem('bxui:paletteVersion')
      })
      await page.reload()
      await page.waitForSelector('.tile')
      assert.equal(await variable('--bx-primary'), '#1d5ecb')
      await checkTheme(page, 'light')
      await click('.tools [aria-label="深色模式"]')
      await checkTheme(page, 'dark')
      await click('.tools [aria-label="浅色模式"]')
      const primary = page.locator('.hero-actions .bx-btn-primary')
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector('.hero-actions .bx-btn-primary'))
            .backgroundColor === 'rgb(29, 94, 203)',
      )
      await primary.hover()
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector('.hero-actions .bx-btn-primary'))
            .backgroundColor === 'rgb(25, 79, 175)',
      )
      await page.mouse.down()
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector('.hero-actions .bx-btn-primary'))
            .backgroundColor === 'rgb(21, 65, 143)',
      )
      await page.mouse.move(5, 5)
      await page.mouse.up()
      assert.ok(await page.locator('.logo img').evaluate((img) => img.naturalWidth > 0))
      assert.ok(await page.locator('.hero-art').evaluate((svg) => svg.getBBox().width > 400))
      assert.equal(await page.locator('.tile').count(), components.length)
      const demoCount = components.reduce((total, item) => total + 1 + item.variants.length, 0)
      assert.ok((await page.innerText('.hero p')).includes(String(demoCount)))
      assert.ok(
        await page
          .locator('.mini-Progress .bx-progress > div')
          .evaluate((el) => el.offsetWidth > 80),
      )
      assert.equal(await page.locator('.mini-Calendar section button').count(), 7)
      assert.ok(
        await page
          .locator('.mini')
          .evaluateAll((nodes) =>
            nodes.every((node) => node.firstElementChild.offsetHeight <= node.clientHeight + 1),
          ),
      )
      await testOverview(page, components)
      console.log(engine.name(), 'all previews, overlay controls and mobile views OK')
      await click('.mini-Switch input')
      assert.equal(await page.locator('.mini-Switch input').first().isChecked(), false)
      await click('.mini-Button .bx-btn')
      assert.match(await page.innerText('.mini-Button'), /已点击/)
      await page.fill('.mini-Form input', 'longaddress'.repeat(4) + '@example.org')
      await click('.mini-Form button')
      const feedback = await page.locator('.mini-Form .bx-msg').boundingBox()
      const submit = await page.locator('.mini-Form button').boundingBox()
      assert.ok(feedback.y >= submit.y + submit.height, 'message covers submit')
      assert.ok(feedback.width <= submit.width + 1, 'message wider than form')
      await checkWidth()
      await page.fill('.mini-Form input', 'new@example.com')
      assert.equal(await page.locator('.mini-Form .bx-msg').count(), 0)
      await click('.categories button:has-text("表单")')
      assert.equal(await page.locator('.tile').count(), formCount)
      await click('[aria-label="列表视图"]')
      assert.equal(await page.locator('.rows .tile').count(), formCount)
      await click('[aria-label="网格视图"]')
      await click('.categories button:first-child')
      await click('.tile-link:has-text("Button")')
      await click('#example-basic .stage .bx-btn')
      assert.match(await page.innerText('#example-basic .stage'), /添加 1/)
      await click('[aria-label="重置示例"]')
      assert.match(await page.innerText('#example-basic .stage'), /添加 0/)
      await click('#example-basic .copy-code')
      await page.waitForFunction(() =>
        document.querySelector('#example-basic .copy-code').innerText.includes('已复制'),
      )
      await page.keyboard.press('Control+k')
      await page.fill('.finder input', '输入框')
      await page.waitForFunction(() => document.querySelectorAll('.matches button').length === 1)
      await page.keyboard.press('Enter')
      await page.waitForSelector('#example-basic .stage input')
      await page.fill('#example-basic .stage input', 'Bingo 中文')
      assert.match(await page.innerText('#example-basic .stage'), /Bingo 中文/)
      await page.locator('#example-basic .stage input').evaluate((input) => {
        input.dispatchEvent(new CompositionEvent('compositionstart'))
        input.value = '草稿'
        input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
      })
      assert.match(await page.innerText('#example-basic .stage'), /Bingo 中文/)
      await page
        .locator('#example-basic .stage input')
        .evaluate((input) => input.dispatchEvent(new CompositionEvent('compositionend')))
      assert.match(await page.innerText('#example-basic .stage'), /草稿/)
      await visit('components/select')
      const city = page.getByRole('combobox', { name: '城市', exact: true })
      const options = page.getByRole('listbox', { name: '城市', exact: true })
      await city.click()
      await options.waitFor()
      const triggerBox = await city.boundingBox()
      const menuBox = await options.boundingBox()
      assert.ok(Math.abs(triggerBox.x - menuBox.x) < 1)
      assert.ok(Math.abs(triggerBox.width - menuBox.width) < 1)
      assert.ok(menuBox.y >= triggerBox.y + triggerBox.height)
      await checkPopup(options)
      assert.equal(await options.getByRole('option', { selected: true }).textContent(), '上海')
      await page.keyboard.press('ArrowDown')
      assert.equal(await options.locator('[data-active]').textContent(), '广州')
      await page.keyboard.press('Escape')
      assert.equal(await city.getAttribute('aria-expanded'), 'false')
      assert.equal(await page.innerText('#example-basic .stage output'), 'sh')
      await page.keyboard.press('Enter')
      await page.keyboard.press('Home')
      await page.keyboard.press('Enter')
      assert.equal(await page.locator('#example-basic .stage select').inputValue(), 'bj')
      assert.equal(await page.innerText('#example-basic .stage output'), 'bj')
      await city.click()
      await options.getByRole('option', { name: '上海' }).click()
      assert.equal(await page.innerText('#example-basic .stage output'), 'sh')
      await city.click()
      await click('#example-basic .sample-heading p')
      assert.equal(await options.count(), 0)
      await page.selectOption('#example-basic .stage select', 'gz')
      assert.equal(await city.textContent(), '广州')
      assert.equal(await page.innerText('#example-basic .stage output'), 'gz')
      const chooseExample = async (name) => {
        const link = page.locator('.contents').getByRole('link', { name, exact: true })
        const id = await link.getAttribute('data-target')
        await link.click()
        await page.locator('#' + id + ':focus').waitFor()
      }
      await chooseExample('搜索与清空')
      let combo = page.locator('#example-search-and-clear .stage [role=combobox]')
      await combo.fill('sh')
      await page.locator('#example-search-and-clear .stage [role=option]').first().waitFor()
      assert.equal(await page.locator('#example-search-and-clear .stage [role=option]').count(), 1)
      await combo.press('Enter')
      assert.equal(await page.inputValue('#example-search-and-clear .stage select'), 'sh')
      await click('#example-search-and-clear .stage .bx-select-clear')
      assert.equal(await page.inputValue('#example-search-and-clear .stage select'), '')
      await combo.fill('sz')
      const unavailable = page.locator(
        '#example-search-and-clear .stage [role=option][aria-disabled=true]',
      )
      await unavailable.waitFor()
      await combo.press('Enter')
      assert.equal(await page.inputValue('#example-search-and-clear .stage select'), '')
      await combo.fill('xx')
      await page.getByText('暂无匹配项', { exact: true }).waitFor()
      await combo.press('Escape')
      assert.equal(await combo.inputValue(), '')
      await chooseExample('多选')
      combo = page.locator('#example-multiple .stage [role=combobox]')
      const chips = () => page.locator('#example-multiple .stage .bx-select-chip').allTextContents()
      assert.deepEqual(await chips(), ['设计', '前端'])
      await combo.click()
      await page.getByRole('option', { name: '后端' }).click()
      assert.deepEqual(await chips(), ['设计', '前端', '后端'])
      await combo.press('Backspace')
      assert.deepEqual(await chips(), ['设计', '前端'])
      await click('#example-multiple .stage .bx-select-clear')
      await click('#example-multiple .stage [type=submit]')
      assert.equal(
        await page.innerText('#example-multiple .stage [role=alert]'),
        '请至少选择一个团队',
      )
      assert.equal(await combo.getAttribute('aria-invalid'), 'true')
      await combo.fill('test')
      await combo.press('Enter')
      assert.deepEqual(await chips(), ['测试'])
      assert.equal(await page.locator('#example-multiple .stage [role=alert]').count(), 0)
      await combo.press('Escape')
      await click('#example-multiple .stage [type=submit]')
      assert.equal(await page.innerText('#example-multiple .stage output'), 'test')
      await click('#example-multiple .stage [type=reset]')
      await page.waitForFunction(
        () => document.querySelectorAll('#example-multiple .stage .bx-select-chip').length === 2,
      )
      assert.deepEqual(await chips(), ['设计', '前端'])
      assert.deepEqual(
        await page
          .locator('#example-multiple .stage form')
          .evaluate((form) => new FormData(form).getAll('team')),
        ['design', 'frontend'],
      )
      await chooseExample('异步搜索')
      combo = page.locator('#example-async-search .stage [role=combobox]')
      await combo.click()
      await page.locator('#example-async-search .stage [aria-busy=true]').waitFor()
      await combo.fill('core')
      await combo.fill('motion')
      const motion = page.getByRole('option', { name: 'BingoX Motion' })
      await motion.waitFor()
      assert.equal(await page.locator('#example-async-search .stage [role=option]').count(), 1)
      await motion.click()
      assert.equal(await page.inputValue('#example-async-search .stage select'), 'BingoX Motion')
      await combo.fill('unknown')
      await page.getByText('没有找到项目', { exact: true }).waitFor()
      await combo.press('Escape')
      assert.equal(await combo.getAttribute('placeholder'), 'BingoX Motion')
      const source = page.locator('#example-async-search .code pre')
      assert.equal(await source.isVisible(), false)
      await click('#example-async-search .view-code')
      assert.equal(await source.isVisible(), true)
      assert.equal(await page.locator('.sample .code pre:visible').count(), 1)
      await chooseExample('API')
      assert.ok((await page.locator('#api').boundingBox()).y < 150)
      await visit('components/table')
      const sort = page.locator('#example-basic .stage th button').first()
      await sort.click()
      assert.match(
        await page.locator('#example-basic .stage tbody tr').first().innerText(),
        /Stable/,
      )
      await sort.click()
      assert.match(await page.locator('#example-basic .stage tbody tr').first().innerText(), /BETA/)
      await sort.click()
      assert.equal(await page.locator('#example-basic .stage [aria-sort]').count(), 0)
      await chooseExample('排序与状态')
      await page.locator('#example-sorting-and-states .stage th button').last().click()
      assert.match(
        await page.locator('#example-sorting-and-states .stage tbody tr').first().innerText(),
        /Select/,
      )
      await click('#example-sorting-and-states .stage input[value="loading"]')
      assert.equal(
        await page.innerText('#example-sorting-and-states .stage [role=status]'),
        '正在加载',
      )
      await click('#example-sorting-and-states .stage input[value="empty"]')
      assert.equal(
        await page.innerText('#example-sorting-and-states .stage [role=status]'),
        '暂无数据',
      )
      await visit('components/button')
      await chooseExample('加载与禁用')
      await click('#example-loading-and-disabled .stage button')
      await page.waitForSelector(
        '#example-loading-and-disabled .stage .bx-btn[aria-busy=true]:disabled',
      )
      await page
        .locator('#example-loading-and-disabled .stage')
        .getByText('已导出', { exact: true })
        .waitFor()
      console.log(
        engine.name(),
        'search, multiple, remote, form reset, sorting and pending states OK',
      )
      await visit('components/checkbox')
      await click('#example-basic .stage input')
      assert.ok(await page.isEnabled('#example-basic .stage button'))
      await click('#example-basic .stage button')
      assert.ok(!(await page.isChecked('#example-basic .stage input')))
      await visit('components/radio')
      await page.locator('#example-basic .stage input').last().check()
      assert.match(await page.innerText('#example-basic .stage'), /dark/)
      await visit('components/form')
      await page.fill('#example-basic .stage input', 'invalid')
      await click('#example-basic .stage button')
      assert.equal(await page.locator('#example-basic .stage .bx-msg').count(), 0)
      const error = page.locator('#example-basic .stage [role=alert]')
      assert.equal(await error.textContent(), '请输入有效的邮箱地址')
      assert.equal(
        await page.getAttribute('#example-basic .stage input', 'aria-errormessage'),
        await error.getAttribute('id'),
      )
      assert.ok(
        await page
          .locator('#example-basic .stage input')
          .evaluate((el) => el === document.activeElement),
      )
      await page.fill('#example-basic .stage input', 'test@example.com')
      await error.waitFor({ state: 'detached' })
      assert.equal(await error.count(), 0)
      const corrected = page.locator('#example-basic .stage input')
      assert.equal(await corrected.getAttribute('aria-invalid'), null)
      assert.equal(await corrected.getAttribute('aria-errormessage'), null)
      await click('#example-basic .stage button')
      assert.match(await page.innerText('#example-basic .stage'), /test@example.com/)
      assert.equal(await page.inputValue('#example-basic .stage input'), 'test@example.com')
      await visit('components/loading')
      assert.ok(
        await page
          .locator('#example-basic .stage .bx-spinner')
          .evaluate(
            (el) => getComputedStyle(el).color === getComputedStyle(el.parentElement).color,
          ),
      )
      await visit('components/tree')
      const root = page.locator('#example-basic .stage [role=treeitem]').first()
      await root.click()
      assert.equal(await root.getAttribute('aria-expanded'), 'false')
      await root.click()
      assert.equal(await root.getAttribute('aria-expanded'), 'true')
      await click('#example-basic .stage [role=treeitem]:has-text("main.tsx")')
      assert.match(await page.innerText('#example-basic .stage output'), /main.tsx/)
      for (const name of ['dialog', 'drawer']) {
        await visit('components/' + name)
        await click('#example-basic .stage .bx-btn')
        await page.waitForSelector('.bx-overlay[open]')
        assert.ok(await page.evaluate(() => document.activeElement.closest('dialog') !== null))
        await page.keyboard.press('Escape')
        await page.waitForSelector('.bx-overlay[open]', { state: 'detached' })
        assert.ok(
          await page
            .locator('#example-basic .stage .bx-btn')
            .first()
            .evaluate((el) => el === document.activeElement),
          'restore focus ' + name,
        )
      }
      await visit('components/tabs')
      await click('#example-basic .stage [role=tab]')
      await page.keyboard.press('ArrowRight')
      assert.match(await page.innerText('#example-basic .stage [role=tabpanel]'), /文档/)
      await visit('components/dropdown')
      const trigger = page.locator('#example-basic .stage .bx-dropdown > button')
      const popup = page.locator('#example-basic .stage .bx-dropdown-panel')
      await trigger.click()
      await popup.waitFor()
      const below = await popup.boundingBox()
      const anchor = await trigger.boundingBox()
      assert.ok(Math.abs(anchor.width - below.width) < 1)
      assert.ok(below.y > anchor.y + anchor.height)
      await checkPopup(popup)
      await page.keyboard.press('Escape')
      await page.setViewportSize({ width: 1366, height: 460 })
      await trigger.evaluate((el) => el.scrollIntoView({ block: 'end' }))
      await trigger.press('ArrowDown')
      await popup.waitFor()
      const above = await popup.boundingBox()
      assert.ok(above.y >= 0 && above.y + above.height < (await trigger.boundingBox()).y)
      await page.keyboard.press('End')
      assert.equal(await page.evaluate(() => document.activeElement.textContent), '归档')
      await page.keyboard.press('Escape')
      assert.ok(await trigger.evaluate((el) => el === document.activeElement))
      await page.setViewportSize({ width: 1366, height: 900 })
      await trigger.click()
      await click('#example-basic .sample-heading p')
      assert.equal(await popup.count(), 0)
      await click('#example-basic .stage .bx-btn')
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      assert.match(await page.innerText('#example-basic .stage .bx-btn'), /编辑/)
      await visit('components/pagination')
      await testPagination(page)
      await visit('theme')
      for (const [idx, expected] of [
        '#1d5ecb',
        '#d63a0e',
        '#087d66',
        '#9d2845',
        '#a04e0c',
        '#282828',
      ].entries()) {
        await page.locator('.palette button').nth(idx).click()
        assert.equal(await variable('--bx-primary'), expected)
        assert.ok((await page.innerText('pre')).includes(expected))
      }
      await click('.palette button:nth-child(2)')
      await page.reload()
      await page.waitForSelector('.theme-panel')
      assert.equal(await variable('--bx-primary'), '#d63a0e', 'explicit vermilion should persist')
      await click('.palette button:first-child')
      await click('.theme-panel input[aria-label="紧凑模式"]')
      assert.equal(await variable('--bx-control'), '32px')
      assert.equal((await page.locator('.settings-email .bx-input').boundingBox()).height, 32)
      await page.fill('.settings-email input', 'bad')
      await click('.settings-actions [type=submit]')
      await page.locator('.settings-demo [role=alert]').waitFor()
      await click('.settings-actions .bx-btn-default')
      // Wait for the native reset to finish before checking the controlled fields.
      await page.locator('.settings-demo [role=alert]').waitFor({ state: 'detached' })
      assert.equal(await page.inputValue('.settings-email input'), 'team@example.com')
      assert.equal(await page.locator('.settings-demo [role=alert]').count(), 0)
      await click('.settings-actions [type=submit]')
      await page.locator('.settings-demo [aria-busy=true]').waitFor()
      await page.locator('.settings-demo').getByText('已保存', { exact: true }).waitFor()

      await page.locator('#rounding').press('End')
      await click('.theme-panel input[aria-label="深色模式"]')
      await page.reload()
      await page.waitForSelector('.theme-panel')
      assert.match(await page.innerText('pre'), /#8bb8ff/)
      assert.equal(await page.getAttribute('.logo img', 'src'), './bingox-inverse.svg')
      assert.match(await page.innerText('pre'), /18px/)
      assert.equal(await page.getAttribute('html', 'data-bx-theme'), 'dark')
      await click('.theme-panel section .bx-btn')
      assert.equal(await variable('--bx-primary'), '#1d5ecb')
      assert.equal(await page.getAttribute('.logo img', 'src'), './bingox.svg')
      await visit('design')
      assert.equal(await page.locator('.brand-assets a[download]').count(), 2)
      for (const img of await page.locator('.brand-assets img').all()) {
        await img.evaluate((el) => el.decode())
      }
      await visit('theme')
      await click('.tools button[aria-label="切换到英文"]')
      await page.waitForSelector('html[lang="en"]')
      assert.match(await page.innerText('h1'), /Theme editor/)
      await click('.tools button[aria-label="Switch to Chinese"]')
      await visit('guide')
      const href = await page.getAttribute('a[download$=".tgz"]', 'href')
      assert.equal(href, './bingox-ui-' + version + '.tgz')
      const pkg = await page.request.get(new URL(href, base).href)
      assert.ok(pkg.ok() && (await pkg.body()).length > 5000)
      console.log(engine.name(), 'interactions, search, theme, downloads OK')
      await testExamples(page, visit)
      await testAdditions(page, visit)
      await testPatterns(page, visit)
      await testMore(page, visit)
      await testReview(page, visit)
      await testWorkflows(page, visit)
      await testIcons(page, visit)
      console.log(engine.name(), 'icon library, search, categories and copying OK')
      console.log(
        engine.name(),
        'record tables, forms, parameter editor, blocks and accessibility OK',
      )
      console.log(engine.name(), 'component variants and advanced interactions OK')
      await page.setViewportSize({ width: 360, height: 780 })
      await visit('')
      await checkWidth()
      await click('.nav-toggle')
      await click('.group a')
      await page.waitForSelector('.sample')
      await visit('components/divider')
      await click('.contents-toggle')
      await click('.contents [data-target=example-vertical]')
      const section = page.locator('#example-vertical:focus')
      await section.waitFor()
      const bar = await page.locator('.contents-toggle').boundingBox()
      assert.ok((await section.boundingBox()).y >= bar.y + bar.height - 1)
      assert.equal(await page.locator('.contents-toggle').getAttribute('aria-expanded'), 'false')
      for (const item of components) {
        await visit('components/' + item.name.toLowerCase())
        assert.equal(await page.locator('.api tbody tr').count(), item.params.length, item.name)
        const examples = [item, ...item.variants]
        const iconLink = page.locator('.contents a[data-target="icons"]')
        assert.equal(await iconLink.count(), item.name === 'Icon' ? 1 : 0, item.name)
        assert.equal(
          await page.locator('.contents a:not([data-target="icons"])').count(),
          examples.length + 3,
          item.name,
        )
        assert.equal(await page.locator('.sample .code pre:visible').count(), 0, item.name)
        if (item.name === 'Input')
          await page.locator('#example-basic .stage input').fill('BingoX'.repeat(24))
        await checkWidth()
        const rendered = await page.locator('.sample').evaluateAll(async (nodes) => {
          for (const node of nodes) node.querySelector('.view-code').click()
          await new Promise((resolve) => requestAnimationFrame(resolve))
          return nodes.map((node) => [
            node.dataset.name,
            node.querySelector('.sample-heading p').textContent,
            !!node.querySelector('.stage>div>*'),
            node.querySelector('.code pre').innerText,
          ])
        })
        assert.deepEqual(
          rendered,
          examples.map((e) => [e.name, e.usage.zh, true, e.example.zh]),
          item.name,
        )
        await checkWidth()
      }
      for (const slug of ['design', 'guide', 'theme', 'blocks', '']) {
        await visit(slug)
        await checkWidth()
      }
      assert.deepEqual(errors, [])
      console.log(engine.name(), 'all component routes and responsive checks OK')
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
