import { execFileSync } from 'node:child_process'
import { constants, copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// npm pack overwrites existing downloads. Stage the new archive separately so a
// build can never replace the bytes that a consumer's lockfile already pins.
const dir = mkdtempSync(join(tmpdir(), 'bingox-ui-pack-'))
try {
  const [{ filename }] = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--pack-destination', dir], { encoding: 'utf8' }),
  )
  const source = join(dir, filename)
  const target = join('public', filename)
  try {
    copyFileSync(source, target, constants.COPYFILE_EXCL)
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    if (!readFileSync(source).equals(readFileSync(target)))
      throw new Error(
        filename +
          ' already exists with different contents. Bump the package version before rebuilding.',
      )
  }
  console.log(target)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
