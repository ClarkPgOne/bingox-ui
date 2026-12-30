import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium, firefox, webkit } from 'playwright'

const file = (path) => readFile('dist/' + path, 'utf8')
const { components } = JSON.parse(await file('components.json'))
const { groups } = JSON.parse(await file('blocks.json'))
const origin = 'https://ui.bingox.tech'
const sitemap = await file('sitemap.xml')
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
const paths = [
  '/',
  '/guide/',
  '/blocks/',
  '/theme/',
  '/design/',
  ...components.map((c) => '/components/' + c.name.toLowerCase() + '/'),
  ...groups.flatMap((g) => [
    '/blocks/category/' + g.id + '/',
    ...g.items.map((b) => '/blocks/' + b.slug + '/'),
  ]),
]
assert.deepEqual(
  urls.sort(),
  paths.flatMap((path) => [origin + path, origin + '/en' + path]).sort(),
)
assert.ok((await file('robots.txt')).includes('Sitemap: ' + origin + '/sitemap.xml'))
const titles = new Set()
for (const path of paths) {
  for (const prefix of ['', '/en']) {
    const url = origin + prefix + path
    const html = await file((prefix + path).slice(1) + 'index.html')
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
    assert.ok(title && !titles.has(title), 'Missing or duplicate title at ' + url)
    titles.add(title)
    assert.ok(html.includes('<html lang="' + (prefix ? 'en' : 'zh-CN') + '">'), url)
    assert.equal(html.match(/rel="canonical"/g)?.length, 1, url)
    assert.ok(html.includes('rel="canonical" href="' + url + '"'), url)
    assert.ok(html.includes('hreflang="en" href="' + origin + '/en' + path + '"'), url)
    assert.ok(html.includes('hreflang="zh-CN" href="' + origin + path + '"'), url)
    assert.match(html, /<meta name="description" content="[^"]+">/)
    assert.ok(html.includes('property="og:url" content="' + url + '"'), url)
    assert.match(html, /name="twitter:card"/)
    assert.match(html, /<h1>[^<]+<\/h1>/)
    const data = JSON.parse(
      html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1],
    )
    assert.equal(data.url, url)
    if (path.startsWith('/components/')) {
      assert.ok(html.includes('id="api"') && html.includes('id="example-basic"'), url)
      assert.match(html, /<pre><code>import /)
    }
    for (const link of html.matchAll(/<a href="\.\/([^"]*)"/g))
      assert.ok(urls.includes(origin + '/' + link[1]), 'Missing target ' + link[1])
  }
}
console.log(urls.length, 'canonical documents, titles, metadata, alternates and internal links OK')

const external = process.env.UI_PREVIEW
const server = external
  ? null
  : await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const base = external || server.resolvedUrls.local[0]
const address = (path) => new URL(path.slice(1), base).href
try {
  const servedMap = await fetch(address('/sitemap.xml'))
  assert.equal(servedMap.status, 200)
  assert.equal(await servedMap.text(), sitemap)
  const rules = await fetch(address('/robots.txt'))
  assert.equal(rules.status, 200)
  assert.equal(await rules.text(), await file('robots.txt'))
  // Verify the server maps every directory to its own document, even without JS.
  for (let start = 0; start < urls.length; start += 6) {
    await Promise.all(
      urls.slice(start, start + 6).map(async (url) => {
        const response = await fetch(address(new URL(url).pathname), { redirect: 'manual' })
        assert.equal(response.status, 200, url)
        assert.match(response.headers.get('content-type') ?? '', /text\/html/)
        assert.ok((await response.text()).includes('rel="canonical" href="' + url + '"'), url)
      }),
    )
  }
  console.log(urls.length, 'HTTP documents, sitemap and robots.txt OK')
  const missing = await fetch(address('/components/missing/'))
  assert.equal(missing.status, 404)
  assert.match(await missing.text(), /noindex/)
  const normalized = await fetch(address('/components/button?section=api'), { redirect: 'manual' })
  assert.equal(normalized.status, 308)
  assert.equal(normalized.headers.get('location'), '/components/button/?section=api')
  for (const engine of process.env.ALL_BROWSERS ? [chromium, firefox, webkit] : [chromium]) {
    const browser = await engine.launch()
    try {
      const reader = await browser.newPage({ javaScriptEnabled: false })
      const res = await reader.goto(address('/components/button/'))
      assert.equal(res.status(), 200)
      assert.match(await reader.locator('h1').innerText(), /Button 按钮/)
      assert.match(await reader.locator('.api').innerText(), /variant/)
      await reader.getByRole('link', { name: 'English' }).click()
      assert.equal(reader.url(), address('/en/components/button/'))
      assert.match(await reader.locator('main').innerText(), /Import on demand/)
      assert.ok((await reader.locator('pre').count()) >= 8)
      await reader.close()

      const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
      })
      const check = async (path, query = '') => {
        await page.waitForURL(address(path) + query)
        await page.locator('main#content').waitFor()
        await page.waitForFunction(
          (url) => document.querySelector('link[rel=canonical]')?.href === url,
          origin + path,
        )
        assert.equal(await page.locator('link[rel=canonical]').count(), 1)
        assert.equal(await page.locator('title').first().textContent(), await page.title())
        assert.equal(
          await page.locator('meta[property="og:url"]').getAttribute('content'),
          origin + path,
        )
        const data = await page.locator('script[type="application/ld+json"]').allTextContents()
        assert.equal(data.length, 1)
        assert.equal(JSON.parse(data[0]).url, origin + path)
      }
      await page.goto(base + '#/components/button?example=sizes')
      await check('/components/button/', '?example=sizes')
      await page.locator('#example-sizes:focus').waitFor()
      await page.locator('.tools [aria-label="切换到英文"]').click()
      await check('/en/components/button/', '?example=sizes')
      await page.locator('.sidebar a[href="/en/components/field/"]').click()
      await check('/en/components/field/')
      // Test history before reload because a reload can create another entry in Firefox.
      await page.goBack()
      await check('/en/components/button/', '?example=sizes')
      await page.goForward()
      await check('/en/components/field/')
      await page.reload()
      await page.locator('.sample').first().waitFor()
      await check('/en/components/field/')
      await page.locator('.sidebar a[href="/en/components/formlist/"]').click()
      await check('/en/components/formlist/')
      await page.locator('main .sample').first().waitFor()
      assert.equal(await page.locator('html').getAttribute('lang'), 'en')
      assert.deepEqual(errors, [])
      console.log(
        engine.name(),
        'no-script reading, deep links, locale switching, reload and history OK',
      )
    } finally {
      await browser.close()
    }
  }
} finally {
  await server?.close()
}
