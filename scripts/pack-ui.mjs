import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { copyFileSync, linkSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'

// npm pack overwrites existing downloads. Stage the new archive separately so a
// build can never replace the bytes that a consumer's lockfile already pins.
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const catalogs = [
  ['lib/components.json', 'components.json'],
  ['generated/site-blocks.json', 'blocks.json'],
]
// Keep the last working catalogs until the matching download is available.
const dir = mkdtempSync('.bingox-ui-pack-')
try {
  for (const [source, file] of catalogs) {
    const staged = join(dir, file)
    copyFileSync(source, staged)
    assert.equal(JSON.parse(readFileSync(staged, 'utf8')).version, version, 'Stale ' + source)
  }
  const [{ filename, version: packedVersion }] = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--pack-destination', dir], { encoding: 'utf8' }),
  )
  assert.equal(packedVersion, version)
  assert.equal(filename, 'bingox-ui-' + version + '.tgz')
  const source = join(dir, filename)
  const embedded = execFileSync('tar', ['-xOf', source, 'package/lib/components.json'], {
    maxBuffer: 8 * 1024 * 1024,
  })
  assert.ok(embedded.equals(readFileSync(join(dir, 'components.json'))), 'Stale packed catalog')
  const target = join('public', filename)
  try {
    // Link the complete archive without overwriting an existing download.
    linkSync(source, target)
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    if (!readFileSync(source).equals(readFileSync(target)))
      throw new Error(
        filename +
          ' already exists with different contents. Bump the package version before rebuilding.',
      )
  }
  for (const [, file] of catalogs) renameSync(join(dir, file), join('public', file))
  console.log(target)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
