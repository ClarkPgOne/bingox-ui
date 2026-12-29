// Run after refreshing the sibling sites. Verify the exact archive, not just semver.
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const json = (file) => JSON.parse(readFileSync(file, 'utf8'))
const version = json('package.json').version
const name = 'bingox-ui-' + version + '.tgz'
const packageBytes = readFileSync('public/' + name)
const integrity = 'sha512-' + createHash('sha512').update(packageBytes).digest('base64')
const catalog = json('public/components.json')
assert.equal(catalog.version, version)
function check(folder, hasCatalog = false) {
  assert.deepEqual(
    readdirSync(folder).filter((n) => /^bingox-ui-.*\.tgz$/.test(n)),
    [name],
    folder,
  )
  assert.ok(packageBytes.equals(readFileSync(folder + '/' + name)), folder + ' archive differs')
  if (hasCatalog)
    for (const file of ['components.json', 'blocks.json'])
      assert.ok(
        readFileSync('public/' + file).equals(readFileSync(folder + '/' + file)),
        folder + ' ' + file + ' differs',
      )
}
check('public', true)
check('dist', true)
for (const [site, folder] of [
  ['bingox-motion', 'public'],
  ['bingox-motion-public', 'public'],
  ['bingox-admin', 'vendor'],
]) {
  const dir = '../' + site + '/'
  if (!existsSync(dir)) continue
  check(dir + folder)
  const dependency = 'file:' + folder + '/' + name
  assert.equal(json(dir + 'package.json').dependencies['@bingox/ui'], dependency, site)
  const lock = json(dir + 'package-lock.json').packages
  assert.equal(lock[''].dependencies['@bingox/ui'], dependency)
  const item = lock['node_modules/@bingox/ui']
  assert.equal(item.version, version)
  assert.equal(item.resolved, dependency)
  assert.equal(item.integrity, integrity, site)
  if (existsSync(dir + 'node_modules/@bingox/ui/package.json')) {
    assert.equal(json(dir + 'node_modules/@bingox/ui/package.json').version, version, site)
    for (const path of [
      'README.md',
      'lib/index.js',
      'lib/index.d.ts',
      'lib/components.json',
      'lib/style.css',
      'lib/model.d.ts',
    ]) {
      assert.ok(
        readFileSync(dir + 'node_modules/@bingox/ui/' + path).equals(readFileSync(path)),
        site + ' stale ' + path,
      )
    }
  }
  if (folder === 'public' && existsSync(dir + 'dist')) check(dir + 'dist')
  console.log(site, version)
}
if (existsSync('../bingox-site'))
  for (const folder of ['public', 'dist']) {
    const base = '../bingox-site/' + folder
    if (!existsSync(base)) continue
    check(base + '/ui', true)
    check(base + '/motion')
    console.log('bingox-site/' + folder, version)
  }
console.log('BingoX UI package and metadata match v' + version)
