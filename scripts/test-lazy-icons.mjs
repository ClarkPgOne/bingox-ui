import assert from 'node:assert/strict'
import { basename } from 'node:path'
import { build } from 'esbuild'
import { paths, corePaths } from '../lib/icon-paths.js'
import { builtinNames, iconChunks } from '../lib/icon-chunks.js'
import { iconBucket } from '../src/ui/icon-bucket.ts'

const parts = await Promise.all(iconChunks.map((load) => load()))
assert.deepEqual(Object.assign({}, ...parts), paths)
assert.deepEqual(builtinNames, Object.keys(corePaths))
assert.ok(parts.every((group) => Object.keys(group).length <= 32), 'oversized icon group')
for (const [name, d] of Object.entries(paths)) {
  const group = parts[iconBucket(name, builtinNames)]
  assert.equal(group[name], d, name)
  for (const key of Object.keys(group))
    assert.equal(Object.hasOwn(corePaths, key), Object.hasOwn(corePaths, name))
}

// Serve real split ESM to the browser, with no Vite plugin or name allowlist.
const { outputFiles } = await build({
  stdin: {
    contents: `
      export { Button, Input, Icon } from '@bingox/ui'
      export { CheckIcon } from '@bingox/ui/icons'
      export { signal, nextTick, mount } from 'bingox'
    `,
    resolveDir: process.cwd(),
  },
  format: 'esm',
  bundle: true,
  splitting: true,
  outdir: 'icons-test',
  write: false,
})
const modules = new Map(outputFiles.map((file) => [basename(file.path), file.text]))
const owner = (key) => basename(outputFiles.find((file) => file.text.includes(paths[key])).path)
const slow = owner('shoppingCart')
const fast = owner('heartPulse')
assert.notEqual(slow, fast)

export async function testLazyIcons(page) {
  const pattern = '**/__lazy-icons__/*.js'
  const requests = []
  const gate = Promise.withResolvers()
  await page.route(pattern, async (route) => {
    const file = basename(route.request().url())
    requests.push(file)
    if (file === slow) await gate.promise
    await route.fulfill({ contentType: 'text/javascript', body: modules.get(file) })
  })
  try {
    const select = (value) => page.evaluate((name) => window.iconFixture.change(name), value)
    const waitFor = (name) =>
      page.waitForFunction((d) => window.iconFixture.read().every((v) => v === d), paths[name])
    const start = await page.evaluate(async () => {
      const { Button, Input, Icon, CheckIcon, signal, nextTick, mount } =
        await import('/__lazy-icons__/stdin.js')
      const name = signal(CheckIcon)
      const host = document.createElement('div')
      const stop = [Button, Input].map((Control) => {
        const el = document.createElement('div')
        host.append(el)
        return mount(() => Control({ get icon() { return name.value }, label: 'Test' }), el)
      })
      const el = document.createElement('div')
      host.append(el)
      stop.push(mount(() => Icon({ get name() { return typeof name.value === 'string' ? name.value : '' } }), el))
      const field = host.querySelector('input')
      field.value = 'draft'
      const read = () => [...host.querySelectorAll('svg path')].map((p) => p.getAttribute('d'))
      window.iconFixture = {
        read,
        async change(value) {
          name.value = value === 'direct' ? CheckIcon : value
          await nextTick()
          return read()
        },
        intact: () => host.querySelector('input') === field && field.value === 'draft',
        dispose: () => stop.forEach((fn) => fn()),
      }
      return read()
    })
    assert.deepEqual(start.slice(0, 2), [paths.check, paths.check])
    assert.deepEqual(requests, ['stdin.js'])
    const first = page.waitForRequest('**/__lazy-icons__/' + slow)
    await select('shoppingCart')
    await first
    await select('heartPulse')
    await waitFor('heartPulse')
    gate.resolve()
    // Wait for the very same HTTP module and any pending reactive effects.
    await page.evaluate(async (file) => {
      await import('/__lazy-icons__/' + file)
      await new Promise(requestAnimationFrame)
    }, slow)
    const snapshot = await page.evaluate(() => window.iconFixture.read())
    assert.deepEqual(snapshot, Array(3).fill(paths.heartPulse))
    assert.deepEqual(await select('shoppingCart'), Array(3).fill(paths.shoppingCart))
    assert.deepEqual((await select('direct')).slice(0, 2), [paths.check, paths.check])
    assert.equal(await page.evaluate(() => window.iconFixture.intact()), true)
    assert.deepEqual(requests, ['stdin.js', slow, fast])
    for (const icon of ['refund', 'microscope', 'refund']) {
      await select(icon)
      await waitFor(icon)
    }
    assert.deepEqual(requests, ['stdin.js', slow, fast, owner('refund'), owner('microscope')])
    assert.equal(await page.evaluate(() => window.iconFixture.intact()), true)
  } finally {
    gate.resolve()
    await page.evaluate(() => {
      window.iconFixture?.dispose()
      delete window.iconFixture
    })
    await page.unroute(pattern)
  }
}
