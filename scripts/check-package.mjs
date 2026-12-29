import { snippet } from '../src/site/snippet.ts'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { build } from 'vite'
import bingox from '@bingox/vite-plugin'

const root = mkdtempSync(join(tmpdir(), 'bingox-example-'))
try {
  // Identical rebuilds are safe. Different bytes require a fresh version,
  // even with the same peer range and the same download path.
  const fixture = join(root, 'pack-fixture')
  mkdirSync(join(fixture, 'public'), { recursive: true })
  writeFileSync(
    join(fixture, 'package.json'),
    JSON.stringify({
      name: '@bingox/ui',
      version: '0.0.0-dev.0',
      files: ['index.js'],
    }),
  )
  const entry = join(fixture, 'index.js')
  const archive = join(fixture, 'public/bingox-ui-0.0.0-dev.0.tgz')
  const pack = () =>
    execFileSync(process.execPath, [resolve('scripts/pack-ui.mjs')], {
      cwd: fixture,
      stdio: 'pipe',
    })
  writeFileSync(entry, 'export default 1')
  pack()
  const original = readFileSync(archive)
  pack()
  writeFileSync(entry, 'export default 2')
  assert.throws(pack, /Bump the package version/)
  assert.ok(original.equals(readFileSync(archive)))

  const { version, components } = JSON.parse(readFileSync('public/components.json', 'utf8'))
  const file = 'bingox-ui-' + version + '.tgz'
  const write = (name, text) => writeFileSync(join(root, name), text)
  cpSync('vendor/core', join(root, 'vendor/core'), { recursive: true })
  cpSync('public/' + file, join(root, file))
  write(
    'package.json',
    JSON.stringify({
      name: 'bingox-example',
      private: true,
      type: 'module',
      dependencies: { bingox: 'file:vendor/core' },
    }),
  )
  execFileSync(
    'npm',
    [
      'install',
      '--offline',
      '--no-fund',
      '--no-audit',
      '--ignore-scripts',
      '--cache',
      join(root, '.cache'),
      './' + file,
    ],
    { cwd: root, stdio: 'inherit' },
  )
  const installed = JSON.parse(
    readFileSync(join(root, 'node_modules/@bingox/ui/package.json'), 'utf8'),
  )
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
  assert.equal(installed.homepage, 'https://ui.bingox.tech/')
  assert.equal(installed.version, version)
  assert.equal(installed.peerDependencies.bingox, manifest.peerDependencies.bingox)
  // A nested runtime would split component ownership between the library and its host.
  execFileSync('npm', ['ls', '--all', 'bingox', '@bingox/ui'], { cwd: root, stdio: 'inherit' })
  const { packages } = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
  assert.deepEqual(
    Object.keys(packages).filter((path) => path.endsWith('node_modules/bingox')),
    ['node_modules/bingox'],
  )
  const installedReadme = readFileSync(join(root, 'node_modules/@bingox/ui/README.md'))
  if (!installedReadme.equals(readFileSync('README.md')))
    throw new Error('The package README differs from the source. Rebuild the download archive.')
  const samples = components
    .flatMap((item) => [item, ...item.variants])
    .flatMap((item) =>
      ['zh', 'en'].map((lang) => {
        const id = item.name + lang
        write(id + '.tsx', item.example[lang])
        return 'export { ' + item.name + 'Example as ' + id + " } from './" + id + "'"
      }),
    )
  const blocks = JSON.parse(readFileSync('generated/blocks.json', 'utf8'))
  for (const [name, raw] of Object.entries(blocks))
    for (const language of ['zh', 'en']) {
      const id = name + language
      write(id + '.tsx', snippet(raw, language))
      samples.push('export { ' + name + 'Example as ' + id + ' } from "./' + id + '"')
    }
  write('account.tsx', readFileSync('scripts/fixtures/account.tsx', 'utf8'))
  write('entry.ts', samples.join('\n') + "\nexport * from './account'")
  write(
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        noEmit: true,
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'preserve',
        strict: true,
        skipLibCheck: true,
        types: [],
      },
      include: ['*.ts', '*.tsx'],
    }),
  )
  execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc')], {
    cwd: root,
    stdio: 'inherit',
  })
  await build({
    root,
    configFile: false,
    plugins: [bingox()],
    logLevel: 'warn',
    build: { lib: { entry: join(root, 'entry.ts'), formats: ['es'], fileName: 'demo' } },
  })
  console.log('Downloaded package compiled with all ' + samples.length + ' localized examples')
} finally {
  rmSync(root, { recursive: true, force: true })
}
