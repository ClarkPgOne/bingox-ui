// Verify the exact archive and catalogs, including sites on a verified release
// while Admin evaluates a preview build. Unknown or extra site archives fail.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'

const json = (file) => JSON.parse(readFileSync(file, 'utf8'))
const integrity = (file) =>
  'sha512-' + createHash('sha512').update(readFileSync(file)).digest('base64')
const releases = json('scripts/ui-releases.json')
const version = json('package.json').version
const siteVersion = version.includes('-') ? '0.5.1' : version
const archive = (v) => 'bingox-ui-' + v + '.tgz'
const catalogs = ['components.json', 'blocks.json']
const lockfile = json('package-lock.json')
assert.equal(lockfile.version, version, 'Stale UI lockfile')
assert.equal(lockfile.packages[''].version, version, 'Stale UI lockfile entry')
for (const file of [archive(version), ...catalogs])
  assert.ok(existsSync('public/' + file), 'Missing public/' + file + '. Run npm run build first.')
for (const file of catalogs)
  assert.equal(json('public/' + file).version, version, 'Stale public/' + file)
const current = Object.fromEntries(
  [archive(version), ...catalogs].map((file) => [file, integrity('public/' + file)]),
)
if (releases[version]) assert.deepEqual(current, releases[version], 'Rebuild under a new version')

function check(folder, expected, hasCatalog = false, local = false) {
  const hashes = expected === version ? current : releases[expected]
  const name = archive(expected)
  const names = readdirSync(folder).filter((n) => /^bingox-ui-.*\.tgz$/.test(n))
  assert.ok(names.includes(name), folder + ' is missing ' + name)
  for (const file of names) {
    // Local documentation builds may retain previously distributed downloads.
    const pinned =
      local && file !== name ? Object.values(releases).find((entry) => entry[file]) : hashes
    assert.equal(integrity(folder + '/' + file), pinned?.[file], folder + '/' + file)
  }
  if (hasCatalog)
    for (const file of catalogs)
      assert.equal(integrity(folder + '/' + file), hashes[file], folder + '/' + file)
  return hashes[name]
}

check('public', version, true, true)
check('dist', version, true, true)
for (const [site, folder, expected] of [
  ['bingox-motion', 'public', siteVersion],
  ['bingox-motion-public', 'public', siteVersion],
  ['bingox-admin', 'vendor', version],
]) {
  const dir = '../' + site + '/'
  if (!existsSync(dir)) continue
  const digest = check(dir + folder, expected)
  const file = folder + '/' + archive(expected)
  const dependency = 'file:' + file
  assert.equal(json(dir + 'package.json').dependencies['@bingox/ui'], dependency, site)
  const lock = json(dir + 'package-lock.json').packages
  assert.equal(lock[''].dependencies['@bingox/ui'], dependency)
  const item = lock['node_modules/@bingox/ui']
  assert.equal(item.version, expected)
  assert.equal(item.resolved, dependency)
  assert.equal(item.integrity, digest, site)
  const installed = dir + 'node_modules/@bingox/ui/'
  if (existsSync(installed + 'package.json')) {
    assert.equal(json(installed + 'package.json').version, expected, site)
    for (const path of [
      'README.md',
      'lib/index.js',
      'lib/index.d.ts',
      'lib/components.json',
      'lib/style.css',
      'lib/model.d.ts',
      ...(expected === version
        ? [
            'lib/icon-paths.js',
            'lib/icon-chunks.js',
            ...readdirSync('lib/icon-chunks').map((file) => 'lib/icon-chunks/' + file),
            'lib/components/Button.js',
            'lib/components/Input.js',
            'lib/icon-catalog.js',
            'lib/icon-shape.js',
            'lib/icons.js',
            'lib/icons.d.ts',
            'lib/icons/shoppingCart.js',
            'lib/icons/shoppingCart.d.ts',
            'lib/vite.js',
            'lib/vite.d.ts',
          ]
        : []),
    ]) {
      const contents = execFileSync('tar', ['-xOf', dir + file, 'package/' + path], {
        maxBuffer: 8 * 1024 * 1024,
      })
      assert.ok(readFileSync(installed + path).equals(contents), site + ' stale ' + path)
      if (expected === version) assert.ok(contents.equals(readFileSync(path)), 'Rebuild ' + path)
    }
  }
  if (folder === 'public' && existsSync(dir + 'dist')) check(dir + 'dist', expected)
  console.log(site, expected)
}
if (existsSync('../bingox-site'))
  for (const folder of ['public', 'dist']) {
    const base = '../bingox-site/' + folder
    if (!existsSync(base)) continue
    check(base + '/ui', siteVersion, true)
    check(base + '/motion', siteVersion)
    console.log('bingox-site/' + folder, siteVersion)
  }
console.log('BingoX UI package and metadata verified for v' + version)
