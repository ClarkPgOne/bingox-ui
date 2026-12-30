import { snippet } from '../src/site/snippet.ts'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import bingox from '@bingox/vite-plugin'

const root = mkdtempSync(join(tmpdir(), 'bingox-example-'))
try {
  // Identical rebuilds are safe. Different bytes require a fresh version,
  // even with the same peer range and the same download path.
  const fixture = join(root, 'pack-fixture')
  for (const folder of ['public', 'lib', 'generated'])
    mkdirSync(join(fixture, folder), { recursive: true })
  const catalog = JSON.stringify({ version: '0.0.0-dev.0' })
  const componentsFile = join(fixture, 'lib/components.json')
  const blocksFile = join(fixture, 'generated/site-blocks.json')
  writeFileSync(componentsFile, catalog)
  writeFileSync(blocksFile, catalog)
  writeFileSync(
    join(fixture, 'package.json'),
    JSON.stringify({
      name: '@bingox/ui',
      version: '0.0.0-dev.0',
      files: ['index.js', 'lib'],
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
  writeFileSync(blocksFile, JSON.stringify({ version: '0.0.0-dev.1' }))
  assert.throws(pack, /Stale generated/)
  writeFileSync(blocksFile, catalog + '\n')
  writeFileSync(componentsFile, catalog + '\n')
  writeFileSync(entry, 'export default 2')
  assert.throws(pack, /Bump the package version/)
  assert.ok(original.equals(readFileSync(archive)))
  for (const name of ['components.json', 'blocks.json'])
    assert.equal(readFileSync(join(fixture, 'public', name), 'utf8'), catalog)

  const { version, components } = JSON.parse(readFileSync('public/components.json', 'utf8'))
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
  assert.equal(version, manifest.version, 'Stale UI download. Run npm run build first.')
  assert.equal(JSON.parse(readFileSync('public/blocks.json', 'utf8')).version, version)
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
  assert.equal(installed.version, version)
  assert.deepEqual(
    readFileSync(join(root, 'node_modules/@bingox/ui/lib/components.json')),
    readFileSync('public/components.json'),
  )
  assert.equal(installed.homepage, 'https://ui.bingox.tech/')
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
  // Exercise package exports from the installed tarball rather than the source tree.
  write(
    'icons-config.mjs',
    "export { bingoxIcons } from '@bingox/ui/vite'\nexport * as icons from '@bingox/ui/icons'\nexport { paths } from '@bingox/ui'",
  )
  const { bingoxIcons, icons, paths } = await import(pathToFileURL(join(root, 'icons-config.mjs')))
  assert.equal(Object.keys(icons).length, Object.keys(paths).length)
  // Each public subpath must share the root component instance, providers and caches.
  write(
    'check-components.mjs',
    `import * as ui from '@bingox/ui'
import assert from 'node:assert/strict'
for (const name of ${JSON.stringify(components.map((item) => item.name))}) {
  const entry = await import('@bingox/ui/components/' + name)
  assert.equal(typeof ui[name], 'function', name)
  assert.equal(entry.default, ui[name], name)
  assert.equal(entry[name], ui[name], name)
}`,
  )
  await import(pathToFileURL(join(root, 'check-components.mjs')))
  write(
    'component-types.ts',
    components.map(({ name }) =>
      "export { default as " + name + ", " + name + " as named" + name + " } from '@bingox/ui/components/" + name + "'",
    ).join('\n'),
  )
  write(
    'all-icons.ts',
    Object.keys(paths)
      .map(
        (key) =>
          'export { default as ' +
          key[0].toUpperCase() +
          key.slice(1) +
          "Icon } from '@bingox/ui/icons/" +
          key +
          "'",
      )
      .join('\n'),
  )
  assert.throws(() => bingoxIcons(['missingIcon']), /Unknown BingoX UI icon/)
  write(
    'icons.tsx',
    `import ShoppingCartIcon from '@bingox/ui/icons/shoppingCart'
import { SearchIcon, PackageCheckIcon, type IconComponent } from '@bingox/ui/icons'
import { Button, Icon, paths, searchIcons } from '@bingox/ui'
export { paths, searchIcons }
const Cart: IconComponent = ShoppingCartIcon
export function Demo() {
  return <div>
    <Cart label="Cart" size={20} />
    <SearchIcon />
    <PackageCheckIcon />
    <Icon name="shoppingCart" />
    <Button icon="shoppingCart">Cart</Button>
  </div>
}`,
  )
  await build({
    root,
    configFile: false,
    plugins: [bingox(), bingoxIcons(['shoppingCart'])],
    logLevel: 'warn',
    build: {
      lib: { entry: join(root, 'icons.tsx'), formats: ['es'], fileName: () => 'icons.js' },
      outDir: 'limited',
      rollupOptions: { external: /^bingox(\/|$)/ },
    },
  })
  const limited = await import(pathToFileURL(join(root, 'limited/icons.js')))
  assert.equal(Object.keys(limited.paths).length, 55)
  assert.equal(limited.paths.shoppingCart, paths.shoppingCart)
  assert.equal(limited.paths.packageCheck, undefined)
  assert.equal(limited.searchIcons('购物车')[0].name, 'shoppingCart')
  assert.deepEqual(
    limited
      .searchIcons()
      .map((i) => i.name)
      .sort(),
    Object.keys(limited.paths).sort(),
  )
  const output = readFileSync(join(root, 'limited/icons.js'), 'utf8')
  assert.ok(output.includes(paths.packageCheck), 'Direct icon imports must bypass the name filter')
  assert.ok(!output.includes(paths.heartPulse), 'Unused icons must not be bundled')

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
  // Guard against reintroducing fixed string names, including in nested data.
  for (const [name, raw] of Object.entries({
    ...JSON.parse(readFileSync('generated/sources.json', 'utf8')),
    ...blocks,
  })) {
    assert.doesNotMatch(raw, /<Icon\b[^>]*\bname=["']|\b(?:icon|loadingIcon)=["']|\bicon:\s*["']|\bicons=\{\[["']/, name)
  }
  // Build the actual copied TSX in isolation. A dependency of an example can
  // accidentally pull in the full registry even if its icons use direct imports.
  const fixedIcons = {
    Icon: ['home', 'star', 'shoppingCart', 'bell', 'settings'],
    IconDemo1: ['compass'],
    IconDemo3: ['clock', 'check', 'warning'],
    IconColor: ['star'],
    IconScale: ['compass'],
    AspectRatioThumbnails: ['folder', 'file', 'layers'],
    Badge: ['bell', 'mail'],
    CarouselCards: ['left', 'right', 'folder', 'file', 'layers'],
    // Controls must not need bingoxIcons() for tree shaking.
    Input: ['user', 'close', 'eye', 'eyeOff'],
    Button: ['plus'],
    ButtonDelayedSpinner: ['upload'],
    MenuIcons: ['home', 'folder', 'settings', 'up', 'down'],
    ButtonDemo6: [],
    OrdersBlock: [
      'search', 'down', 'left', 'right', 'chevronsLeft', 'chevronsRight', 'more', 'close',
      'check', 'edit', 'eye', 'sort', 'up', 'eyeOff',
    ],
    ArticlesBlock: ['star', 'search', 'close', 'eye', 'eyeOff', 'empty'],
    ProductsBlock: ['heart', 'empty'],
  }
  for (const [name, expected] of Object.entries(fixedIcons)) {
    const result = await build({
      root,
      configFile: false,
      logLevel: 'warn',
      plugins: [bingox()],
      build: {
        write: false,
        lib: { entry: join(root, name + 'zh.tsx'), formats: ['es'] },
        rollupOptions: { external: /^bingox(\/|$)/ },
      },
    })
    const chunks = [result].flat().flatMap((bundle) => bundle.output).filter((i) => i.type === 'chunk')
    // Follow all static dependencies. A dynamic import must not turn into a
    // preload or a static import of an entire table through a shared chunk.
    const visited = new Set()
    function visit(chunk) {
      if (!chunk || visited.has(chunk)) return
      visited.add(chunk)
      for (const key of chunk.imports) visit(chunks.find((c) => c.fileName === key))
    }
    chunks.filter((c) => c.isEntry).forEach(visit)
    const js = Array.from(visited, (c) => c.code).join('\n')
    const used = Object.keys(paths).filter((key) => js.includes(JSON.stringify(paths[key])))
    assert.deepEqual(used.sort(), expected.sort(), name + ' retained unexpected icon paths')
    if (name === 'ButtonDemo6' || name === 'Button' || name === 'Input' || name.endsWith('Block')) {
      const lazy = chunks.filter((c) => !visited.has(c)).map((c) => c.code).join('\n')
      for (const key of Object.keys(paths))
        assert.ok(lazy.includes(JSON.stringify(paths[key])), name + ' cannot resolve ' + key)
    }
  }
  console.log('Verified default icon splitting, dynamic names and the optional synchronous filter')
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
