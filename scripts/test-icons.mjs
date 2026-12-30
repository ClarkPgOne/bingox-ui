import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { build } from 'esbuild'
import { testLazyIcons } from './test-lazy-icons.mjs'
import { iconCategories, paths, searchIcons } from '../lib/index.js'

// Check the geometry that actually survives bundling, independently of byte-size changes.
async function checkPaths(contents, expected, ignoreAnnotations = false) {
  const { outputFiles } = await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    format: 'esm',
    ignoreAnnotations,
    splitting: true,
    outdir: 'icon-check',
    minify: true,
    external: ['bingox', 'bingox/*'],
    write: false,
  })
  const entry = outputFiles.find((file) => file.path.endsWith('/stdin.js'))
  const used = Object.keys(paths).filter((key) => entry.text.includes(JSON.stringify(paths[key])))
  assert.deepEqual(used.sort(), expected.sort(), contents)
}
await checkPaths("export { Divider, searchIcons } from '@bingox/ui'", [])
await checkPaths("export { default } from '@bingox/ui/icons/shoppingCart'", ['shoppingCart'])
await checkPaths("export { default } from '@bingox/ui/icons/refund'", ['refund'])
await checkPaths("export { MicroscopeIcon, ChartFunnelIcon } from '@bingox/ui/icons'", [
  'microscope',
  'chartFunnel',
])
await checkPaths("export { SearchIcon, ShoppingCartIcon } from '@bingox/ui/icons'", [
  'search',
  'shoppingCart',
])

// These controls previously retained every path just to render a fixed glyph.
await checkPaths("export { Tag, Dialog, Drawer } from '@bingox/ui'", ['close'])
await checkPaths("export { InputNumber } from '@bingox/ui'", ['minus', 'plus'])
await checkPaths("export { Tabs } from '@bingox/ui'", ['left', 'right', 'close'])

await checkPaths("export { Button, Icon } from '@bingox/ui'", [])
await checkPaths("export { Input } from '@bingox/ui'", ['close', 'eye', 'eyeOff'])
await checkPaths("export { Rate } from '@bingox/ui'", ['star', 'heart'])
await checkPaths("export { Select } from '@bingox/ui'", ['down', 'close', 'check'])
await checkPaths("export { Menu } from '@bingox/ui'", ['down', 'up'])
await checkPaths("export { QRCode } from '@bingox/ui'", [
  'star', 'heart', 'user', 'box', 'download', 'success', 'reset',
])

// The Vite dev prebundler may ignore pure annotations on package initializers.
await checkPaths(
  "export { default as Button } from '@bingox/ui/components/Button'; " +
    "export { Input } from '@bingox/ui/components/Input'; " +
    "export { default as Search } from '@bingox/ui/icons/search'",
  ['search', 'close', 'eye', 'eyeOff'],
  true,
)

const standalone = await build({
  stdin: {
    contents:
      "export { mount, signal, nextTick } from 'bingox'; export {Button, Message, Input, Menu} from '@bingox/ui'; export * as icons from '@bingox/ui/icons'; export {default as cart} from '@bingox/ui/icons/shoppingCart'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'iife',
  globalName: 'iconTest',
  write: false,
})

const all = searchIcons()
const names = all.map((item) => item.name)
assert.equal(names.length, 1054)
assert.equal(iconCategories.length, 30)
assert.equal(new Set(names.map((n) => n.toLowerCase())).size, names.length)
assert.equal(new Set(all.map((item) => item.zh)).size, names.length)

// Pin the pre-expansion name set without requiring an old, untracked tarball.
const original = new Set(Object.keys(paths).slice(0, 554))
assert.equal(
  createHash('sha256').update([...original].sort().join('\n')).digest('hex'),
  '5c3b8f7dea40e43939d69ec011b1520714a6665de73377c29aba6b3fdc70e31b',
  'The first 554 registry entries must match the icons shipped in 0.5.2-dev.7.1',
)
const additions = names.filter((name) => !original.has(name))
assert.equal(additions.length, 500)
assert.equal(new Set(iconCategories.map((group) => group.id)).size, iconCategories.length)
assert.deepEqual([...names].sort(), Object.keys(paths).sort())
assert.equal(new Set(Object.values(paths)).size, names.length)
for (const { name, zh } of all) {
  assert.equal(searchIcons(name)[0]?.name, name)
  assert.equal(searchIcons(zh)[0]?.name, name)
}
for (const term of ['购物车', 'shoppingCart', 'SHOPPING-CART', 'shopping_cart', 'shopping cart']) {
  assert.equal(searchIcons(term, 'commerce')[0]?.name, 'shoppingCart')
}
for (const [term, name] of [
  ['快递柜', 'parcelLocker'],
  ['退钱', 'refund'],
  ['工牌', 'idCardLanyard'],
  ['ci cd', 'pipeline'],
  ['一次性密码', 'otp'],
  ['CHART-FUNNEL', 'chartFunnel'],
  ['microscope', 'microscope'],
]) assert.ok(searchIcons(term).some((item) => item.name === name), term)
assert.equal(searchIcons('垃圾桶')[0]?.name, 'trash')
assert.equal(searchIcons('shoppingCart', 'time').length, 0)

export async function testIcons(page, visit) {
  const viewport = page.viewportSize()
  await visit('components/icon')
  await testLazyIcons(page)
  // Equivalent SVG paths can use different commands. Compare the painted strokes too.
  const duplicates = await page.evaluate((drawings) => {
    const canvas = document.createElement('canvas')
    // Include a two-pixel margin on every side to catch strokes outside the viewBox.
    canvas.width = canvas.height = 52
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.translate(2, 2)
    ctx.scale(2, 2)
    ctx.lineWidth = 1.8
    ctx.lineJoin = ctx.lineCap = 'round'
    const masks = new Map()
    const pairs = []
    for (const [name, path] of Object.entries(drawings)) {
      ctx.clearRect(-1, -1, 26, 26)
      ctx.stroke(new Path2D(path))
      const pixels = ctx.getImageData(0, 0, 52, 52).data
      let mask = ''
      for (let i = 0; i < 52 * 52; i++) {
        const painted = pixels[4 * i + 3] >= 128
        if (painted && (i % 52 < 2 || i % 52 >= 50 || i < 2 * 52 || i >= 50 * 52))
          throw Error('Clipped icon: ' + name)
        mask += painted ? '1' : '0'
      }
      if (!mask.includes('1')) throw Error('Empty icon: ' + name)
      if (masks.has(mask)) pairs.push([name, masks.get(mask)])
      masks.set(mask, name)
    }
    return pairs
  }, paths)
  assert.deepEqual(duplicates, [])
  await page.addScriptTag({ content: standalone.outputFiles[0].text })
  const rendered = await page.evaluate(async () => {
    const { icons, mount, signal, nextTick, cart } = iconTest
    const root = document.createElement('div')
    const geometry = {}
    for (const [component, fn] of Object.entries(icons)) {
      const dispose = mount(() => fn({}), root)
      geometry[component] = root.querySelector('path')?.getAttribute('d')
      dispose()
    }
    const size = signal(16)
    const label = signal('')
    const dispose = mount(
      () =>
        cart({
          get size() {
            return size.value
          },
          get label() {
            return label.value || undefined
          },
        }),
      root,
    )
    const svg = root.querySelector('svg')
    const before = [svg.getAttribute('width'), svg.getAttribute('aria-hidden')]
    size.value = 24
    label.value = 'Cart'
    await nextTick()
    const after = [
      svg.getAttribute('height'),
      svg.getAttribute('role'),
      svg.getAttribute('aria-label'),
      svg.getAttribute('aria-hidden'),
    ]
    dispose()
    return { geometry, before, after }
  })
  assert.equal(Object.keys(rendered.geometry).length, names.length)
  for (const key of names)
    assert.equal(rendered.geometry[key[0].toUpperCase() + key.slice(1) + 'Icon'], paths[key], key)
  assert.deepEqual(rendered.before, ['16', 'true'])
  assert.deepEqual(rendered.after, ['24', 'img', 'Cart', 'false'])
  // String props must remain reactive even after switching to an imported component.
  const sequence = await page.evaluate(async () => {
    const { icons, mount, signal, nextTick, Button, Message, Input, Menu } = iconTest
    const root = document.createElement('div')
    const source = signal(icons.PlusIcon)
    const loading = signal(false)
    const dispose = mount(() => Button({
      get icon() { return source.value },
      get loading() { return loading.value },
      loadingIcon: icons.UploadIcon,
      label: 'Save',
    }), root)
    const button = root.querySelector('button')
    const events = []
    async function record() {
      await nextTick()
      // This in-memory IIFE inlines import() as a promise. Allow it to settle.
      if (typeof source.value === 'string') await new Promise(requestAnimationFrame)
      const svg = root.querySelector('svg')
      const d = svg?.querySelector('path')?.getAttribute('d')
      events.push([
        button === root.querySelector('button'),
        root.querySelectorAll('svg').length,
        svg?.getAttribute('width') ?? null,
        svg?.getAttribute('aria-hidden') ?? null,
        d ?? null,
      ])
    }
    await record()
    for (const value of ['shoppingCart', 'heartPulse', icons.CheckIcon]) {
      source.value = value
      await record()
    }
    loading.value = true
    await record()
    loading.value = false
    await record()
    source.value = undefined
    await record()
    source.value = icons.FolderIcon
    await record()
    dispose()
    function pathsOf(view) {
      const stop = mount(view, root)
      const values = Array.from(root.querySelectorAll('svg.bx-icon path'), (el) => el.getAttribute('d'))
      stop()
      return values
    }
    return {
      events,
      message: pathsOf(() => Message({ icon: icons.FileIcon })),
      original: pathsOf(() => Message({ tone: 'success' })),
      input: pathsOf(() => Input({ icon: icons.MailIcon })),
      menu: pathsOf(() => Menu({ items: ['One', 'Two'], icons: [icons.StarIcon, 'shoppingCart'] })),
    }
  })
  assert.deepEqual(sequence.events, [
    'plus', 'shoppingCart', 'heartPulse', 'check', 'upload', 'check', null, 'folder',
  ].map((key) => key ? [true, 1, '16', 'true', paths[key]] : [true, 0, null, null, null]))
  assert.deepEqual(sequence.message, [paths.file])
  assert.deepEqual(sequence.original, [paths.success])
  assert.deepEqual(sequence.input, [paths.mail])
  assert.deepEqual(sequence.menu, [paths.star, paths.shoppingCart])
  const library = page.locator('.icons')
  const tiles = library.locator('.icon-tile')
  const input = library.locator('.icon-query input')
  const groups = library.locator('.icon-categories button')
  const next = library.locator('.bx-page-step').last()
  const seen = []
  // Inspect the actual paths on every page, including the last partial page.
  while (seen.length < names.length) {
    const batch = await tiles.evaluateAll((buttons) =>
      buttons.map((button) => {
        const path = button.querySelector('svg path')
        const box = path.getBBox()
        return {
          name: button.dataset.icon,
          path: path.getAttribute('d'),
          valid:
            path.getTotalLength() > 0 &&
            box.x >= -0.01 &&
            box.y >= -0.01 &&
            box.x + box.width <= 24.01 &&
            box.y + box.height <= 24.01,
        }
      }),
    )
    assert.ok(batch.length > 0)
    for (const entry of batch) {
      assert.ok(entry.valid, entry.name)
      assert.equal(entry.name, names[seen.length])
      assert.equal(entry.path, paths[entry.name])
      seen.push(entry.name)
    }
    if (seen.length < names.length) await next.click()
  }
  assert.ok(await next.isDisabled())
  const recent = library.locator('.icon-hint .bx-choice')
  await recent.click()
  assert.equal(await page.locator('#icons span').textContent(), '500')
  const fresh = []
  while (fresh.length < additions.length) {
    const batch = await tiles.evaluateAll((list) => list.map((b) => b.dataset.icon))
    assert.ok(batch.length)
    fresh.push(...batch)
    if (fresh.length < additions.length) await next.click()
  }
  assert.deepEqual(fresh, additions)
  await library.getByRole('button', { name: '财务办公', exact: true }).click()
  await input.fill('退款')
  assert.equal(await tiles.count(), 1)
  assert.equal(await tiles.first().getAttribute('data-icon'), 'refund')
  await input.fill('wallet')
  assert.equal(await library.locator('[data-icon="wallet"]').count(), 0)
  await recent.click()
  assert.equal(await tiles.first().getAttribute('data-icon'), 'wallet')
  await input.fill('')
  assert.equal(await groups.count(), iconCategories.length + 1)
  for (const [i, group] of iconCategories.entries()) {
    await groups.nth(i + 1).click()
    assert.equal(await groups.nth(i + 1).getAttribute('aria-pressed'), 'true')
    assert.deepEqual(
      await tiles.evaluateAll((list) => list.map((b) => b.dataset.icon)),
      group.icons.map(([name]) => name),
    )
  }
  await input.fill('shopping-cart')
  await library.locator('.icon-no-results button').click()
  assert.equal(await input.inputValue(), '')
  assert.equal(await groups.first().getAttribute('aria-pressed'), 'true')
  assert.equal(await library.locator('[aria-current="page"]').textContent(), '1')
  await input.fill('购物车')
  const cart = tiles.first()
  assert.equal(await cart.getAttribute('data-icon'), 'shoppingCart')
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.iconText = text
        },
      },
    })
  })
  try {
    await input.fill('显微镜')
    await library.locator('[data-icon="microscope"]').click()
    assert.equal(
      await page.evaluate(() => window.iconText),
      "import MicroscopeIcon from '@bingox/ui/icons/microscope'\n\n<MicroscopeIcon />",
    )
    await input.fill('购物车')
    await cart.click()
    assert.equal(
      await page.evaluate(() => window.iconText),
      "import ShoppingCartIcon from '@bingox/ui/icons/shoppingCart'\n\n<ShoppingCartIcon />",
    )
    await library.locator('.bx-segmented label:has([value=code])').click()
    await cart.click()
    assert.equal(await page.evaluate(() => window.iconText), '<Icon name="shoppingCart" />')
    await library.locator('.bx-segmented label:has([value=name])').click()
    await cart.press('Enter')
    assert.equal(await page.evaluate(() => window.iconText), 'shoppingCart')
    await library.locator('.icon-tile[data-copied]').waitFor()
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        throw Error('Clipboard unavailable')
      }
      document.execCommand = () => false
    })
    await cart.click()
    assert.equal(await library.locator('.icon-fallback textarea').inputValue(), 'shoppingCart')
  } finally {
    await page.evaluate(() => {
      delete navigator.clipboard
      delete window.iconText
      delete document.execCommand
    })
  }
  await input.press('Escape')
  assert.equal(await input.inputValue(), '')
  assert.equal(await library.locator('.icon-fallback').count(), 0)
  await page.setViewportSize({ width: 360, height: 780 })
  await library.locator('[role=combobox]').click()
  await page.getByRole('option', { name: '购物物流', exact: true }).click()
  assert.equal(await tiles.count(), searchIcons('', 'commerce').length)
  await recent.click()
  await input.fill('快递柜')
  assert.equal(await tiles.first().getAttribute('data-icon'), 'parcelLocker')
  await input.fill('shoppingCart')
  await library.locator('.icon-no-results button').click()
  assert.equal(await recent.locator('input').isChecked(), false)
  await input.fill('SHOPPING_CART')
  assert.equal(await tiles.count(), 1)
  assert.equal(await cart.getAttribute('data-icon'), 'shoppingCart')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.setViewportSize(viewport)
  const stage = (name) => page.locator('.sample[data-name="' + name + '"] .stage')
  const glyph = (name) => stage(name).locator('svg.bx-icon path').first().getAttribute('d')
  const sizes = stage('IconDemo1').locator('svg.bx-icon')
  assert.deepEqual(await sizes.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('width'))), [
    '16',
    '20',
    '24',
    '32',
    '40',
  ])
  assert.equal(await sizes.first().getAttribute('aria-label'), '探索')
  assert.deepEqual(
    await stage('IconDemo3')
      .locator('svg.bx-icon path')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('d'))),
    [paths.clock, paths.check, paths.warning],
  )
  assert.equal(await stage('IconColor').locator('svg.bx-icon').count(), 3)
  const scale = stage('IconScale')
  await scale.locator('input[type=range]').press('ArrowRight')
  assert.equal(await scale.locator('svg.bx-icon').getAttribute('width'), '36')
  assert.equal(await glyph('IconScale'), paths.compass)
  for (const [name, first, second] of [
    ['IconDemo2', 'grid', 'list'],
    ['IconFavorite', 'plus', 'check'],
  ]) {
    const button = stage(name).locator('button')
    assert.equal(await glyph(name), paths[first])
    await button.click()
    await stage(name).locator('path[d="' + paths[second] + '"]').first().waitFor()
    assert.equal(await glyph(name), paths[second])
    await button.press('Enter')
    assert.equal(await glyph(name), paths[first])
  }
  const picker = page
    .locator('.sample')
    .filter({ has: page.locator('input[placeholder="shoppingCart"]') })
  await picker.locator('input[placeholder="shoppingCart"]').fill('心率')
  assert.match(await picker.innerText(), /heartPulse/)
  const picked = picker.locator('.stage .bx-space svg.bx-icon path')
  await picker.locator('.stage .bx-space path[d="' + paths.heartPulse + '"]').first().waitFor()
  assert.equal(await picked.first().getAttribute('d'), paths.heartPulse)
  const order = page.locator('.icon-switch-demo')
  const number = order.locator('input')
  await number.fill('BX-42')
  const expectOrder = async (field, action) => {
    await order.locator('.bx-input path[d="' + paths[field] + '"]').waitFor()
    assert.equal(await order.locator('button path').getAttribute('d'), paths[action])
    assert.equal(await number.inputValue(), 'BX-42')
  }
  await expectOrder('shoppingCart', 'check')
  await order.locator('button').click()
  await expectOrder('packageCheck', 'reset')
  await order.locator('button').click()
  await expectOrder('shoppingCart', 'check')
  await visit('design')
  await input.fill('shoppingCart')
  assert.equal(await cart.getAttribute('data-icon'), 'shoppingCart')
}
