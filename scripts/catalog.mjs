import { paths } from '../lib/icon-paths.js'
import { iconComponentName, iconImportLine } from '../src/site/icon-import.ts'
import { propDetails } from '../src/site/api.ts'
import { snippet } from '../src/site/snippet.ts'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import ts from 'typescript'

const read = (path) => readFileSync(path, 'utf8')
writeFileSync(
  'lib/QR-LICENSE.txt',
  read('LICENSE').replace('2026 ClarkPgOne', '2009 Kazuhiko Arase'),
)
copyFileSync('public/lucide-LICENSE.txt', 'lib/lucide-LICENSE.txt')
const entries = JSON.parse(read('src/site/entries.json'))
const blockGroups = JSON.parse(read('src/site/block-catalog.json'))
const sources = [
  'examples',
  'demos/workflows',
  'demos/accounts',
  'demos/extensions',
  'demos/blocks',
  ...readdirSync('src/site/demos')
    .filter((f) => /^blocks-.+\.tsx$/.test(f))
    .sort()
    .map((f) => 'demos/' + f.slice(0, -4)),
  'demos/advanced',
  'demos/more-basic',
  'demos/more-layout',
  'demos/more-form',
  'demos/more-data',
  'demos/more-feedback',
  'demos/more-navigation',
  'demos/patterns-inputs',
  'demos/patterns-views',
  'demos/patterns-actions',
  ...new Set(entries.map((c) => 'demos/' + c.category)),
]
const examples = sources.flatMap(
  (name) =>
    ts.createSourceFile(
      name + '.tsx',
      read('src/site/' + name + '.tsx'),
      ts.ScriptTarget.Latest,
      true,
    ).statements,
)
const program = ts.createProgram(['src/ui/index.ts'], {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  jsx: ts.JsxEmit.Preserve,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
})
const checker = program.getTypeChecker()
const api = checker.getExportsOfModule(
  checker.getSymbolAtLocation(program.getSourceFile('src/ui/index.ts')),
)
const types =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
const typeString = (type) =>
  checker.typeToString(type, undefined, types).replace(/import\("[^"]+"\)\./g, '')
// TypeScript can report structurally equal callbacks from distinct controlled/uncontrolled branches.
function propType(symbol, component) {
  const type = checker.getTypeOfSymbolAtLocation(symbol, component)
  if (type.isUnion()) {
    const members = type.types.filter((part) => !(part.flags & ts.TypeFlags.Undefined))
    if (members.length > 1 && members.every((part) => part.getCallSignatures().length)) {
      const unique = [...new Set(members.map(typeString))]
      return unique.length === 1 ? unique[0] : unique.map((part) => '(' + part + ')').join(' | ')
    }
  }
  return typeString(type).replace(/ \| undefined$/, '')
}
const variants = JSON.parse(read('src/site/variants.json'))
const notes = JSON.parse(read('src/site/example-notes.json'))
function usage(name) {
  const [zh, en] = notes[name] ?? []
  if (!zh || !en) throw new Error('Missing bilingual example description for ' + name)
  return { zh, en }
}

const iconKeys = new Map(Object.keys(paths).map((key) => [iconComponentName(key), key]))
const directImport = (tag) => iconImportLine(iconKeys.get(tag))
const sampleModules = new Map()
const uiTags = new Set(['For', ...api.map((item) => item.name)])

function exampleFor(name) {
  const demo = examples.find((s) => ts.isFunctionDeclaration(s) && s.name.text === name + 'Example')
  if (!demo) throw new Error('Missing example for ' + name)
  const used = new Set()
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText()
      // Local JSX tags (e.g. a glyph in a map callback) need no import.
      if (uiTags.has(tag)) used.add(tag)
    }
    // An imported icon can be a JSX tag, a prop, or a value in nested item data.
    if (ts.isIdentifier(node) && iconKeys.has(node.text)) used.add(node.text)
    ts.forEachChild(node, visit)
  }
  if (demo.getText().includes('createToasts(')) used.add('createToasts')
  if (demo.getText().includes('searchIcons(')) used.add('searchIcons')
  visit(demo)
  const framework = used.delete('For') ? "import { For } from 'bingox'\n" : ''
  const icons = [...used].filter((tag) => iconKeys.has(tag))
  for (const tag of icons) used.delete(tag)
  const body = demo.getText()
  sampleModules.set(name, { used, icons, framework, body })
  // Show a dedicated subpath for one fixed icon and a named import for a set.
  const lines = []
  if (used.size) lines.push('import { ' + [...used].join(', ') + " } from '@bingox/ui'")
  if (icons.length === 1) lines.push(directImport(icons[0]))
  if (icons.length > 1) lines.push('import { ' + icons.join(', ') + " } from '@bingox/ui/icons'")
  lines.push("import '@bingox/ui/style.css'")
  return lines.join('\n') + '\n' + framework + '\n' + body
}
const components = await Promise.all(
  entries.map(async (entry) => {
    const component = api.find((sym) => sym.name === entry.name)?.valueDeclaration
    if (!component) throw new Error('Missing component or example for ' + entry.name)
    const props = checker.getTypeAtLocation(component.parameters[0])
    const params = checker.getPropertiesOfType(props).map((sym) => ({
      name: sym.name,
      required: !(sym.flags & ts.SymbolFlags.Optional),
      type: propType(sym, component),
    }))
    const { outputFiles } = await build({
      stdin: {
        contents: 'export { ' + entry.name + " } from './lib/index.js'",
        resolveDir: process.cwd(),
      },
      format: 'esm',
      // Count only the initial ESM graph. Optional QR and name lookups load on use.
      splitting: true,
      outdir: 'size-check',
      external: ['bingox'],
      bundle: true,
      minify: true,
      write: false,
    })
    const main = outputFiles.find((file) => file.path.endsWith('/stdin.js'))
    if (!main) throw new Error('Missing ESM entry for ' + entry.name)
    return {
      ...entry,
      params,
      gzipBytes: gzipSync(main.contents).length,
      usage: usage(entry.name),
      example: exampleFor(entry.name),
      variants: (variants[entry.name] ?? []).map(([suffix, zh, en]) => ({
        name: entry.name + suffix,
        slug: en
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
        zh,
        en,
        usage: usage(entry.name + suffix),
        example: exampleFor(entry.name + suffix),
      })),
    }
  }),
)
// Keep the complete union on Icon.name and reference it from other component props.
const iconNames = components
  .find((c) => c.name === 'Icon')
  .params.find((p) => p.name === 'name').type
for (const item of components) {
  if (item.name !== 'Icon')
    for (const param of item.params) param.type = param.type.replaceAll(iconNames, 'IconName')
  const slugs = item.variants.map((v) => v.slug)
  if (slugs.includes('') || new Set(slugs).size !== slugs.length)
    throw new Error('Invalid example URL for ' + item.name)
}
// A subpath gives dependency prebundlers an explicit list of used exports.
// Re-exporting keeps provider context and the name cache shared with the root.
mkdirSync('lib/components', { recursive: true })
for (const { name } of components) {
  const source = 'export { ' + name + ', ' + name + " as default } from '../index.js'\n"
  writeFileSync('lib/components/' + name + '.js', source)
  writeFileSync('lib/components/' + name + '.d.ts', source)
}
const meta = { name: '@bingox/ui', version: JSON.parse(read('package.json')).version, components }
// Bundle each TSX template once, but keep both localized examples in the public API.
mkdirSync('generated', { recursive: true })
const sourcesByName = Object.fromEntries(
  components
    .flatMap((entry) => [entry, ...entry.variants])
    .map((item) => [item.name, item.example]),
)
writeFileSync('generated/sources.json', JSON.stringify(sourcesByName))
writeFileSync(
  'generated/catalog.json',
  JSON.stringify(meta, (key, value) => {
    if (key === 'example') return undefined
    return key === 'type' && value === iconNames ? 'IconName' : value
  }),
)
const localize = (key, value) =>
  key === 'example' ? { zh: snippet(value, 'zh'), en: snippet(value, 'en') } : value
const manifest = {
  ...meta,
  components: components.map((entry) => ({
    ...entry,
    params: entry.params.map((p) => ({ ...p, ...propDetails(entry.name, p.name, p.type) })),
  })),
}
writeFileSync('lib/components.json', JSON.stringify(manifest, localize, 2) + '\n')
copyFileSync('src/ui/style.css', 'lib/style.css')
console.log('Generated examples and declarations for ' + components.length + ' components')

// Compile only the overview examples up front. Component routes import their
// own examples and matching source together, from the very same declarations.
mkdirSync('generated/pages', { recursive: true })
function moduleText(list, root) {
  const used = new Set()
  const imports = new Set()
  const bodies = list.map(({ name }) => {
    const { used: names, icons, framework, body } = sampleModules.get(name)
    for (const tag of names) used.add(tag)
    if (framework) imports.add(framework)
    // Import shared icons only once, even when examples mix named and direct imports.
    for (const tag of icons) imports.add(directImport(tag) + '\n')
    return body
  })
  // Keep the search catalog in the lazy icon example module.
  if (used.has('searchIcons')) {
    used.delete('searchIcons')
    used.delete('Icon')
    imports.add("import { Icon, searchIcons } from '@bingox/ui'\n")
  }
  return (
    "import {t} from '" +
    root +
    "src/site/state'\nimport {" +
    [...used].join(',') +
    "} from '" +
    root +
    "src/ui'\n" +
    [...imports].join('') +
    bodies.join('\n')
  )
}
writeFileSync('generated/basics.tsx', moduleText(components, '../'))
for (const c of components) {
  const list = [c, ...c.variants]
  const text = moduleText(list, '../../')
  const raw = Object.fromEntries(list.map(({ name, example }) => [name, example]))
  // Offer opt-in switches for optional literal/boolean props not already bound in the basic sample.
  const tag = '<' + c.name
  const opening = c.example.match(new RegExp(tag + '(?=\\s|/|>)[^>]*'))?.[0]
  const knobs = {}
  if (opening)
    for (const { name, required, type } of c.params) {
      if (
        required ||
        new RegExp('\\b' + name + '\\b').test(opening) ||
        [
          'multiple',
          'value',
          'defaultValue',
          'open',
          'modal',
          ...(c.name === 'Chart' ? [] : ['type']),
          'children',
          'trigger',
          'defaultOpen',
          'hasMore',
          'autoFocus',
          'closable',
        ].includes(name)
      )
        continue
      if (type === 'boolean') knobs[name] = ['true', 'false']
      else if (type === 'Tone')
        knobs[name] = ['primary', 'success', 'warning', 'danger', 'neutral', 'info']
      else if (name === 'icon' && type === 'IconSource')
        knobs[name] = ['search', 'check', 'edit', 'info', 'star', 'heart']
      else if (
        type === 'number' &&
        ['gap', 'rowGap', 'angle', 'height', 'ratio', 'duration'].includes(name)
      ) {
        const numbers = {
          gap: ['4', '8', '16', '24'],
          rowGap: ['4', '8', '16', '24'],
          angle: ['-30', '0', '30'],
          height: ['120', '180', '240'],
          ratio: ['1', '1.5', '1.778'],
          duration: ['4', '10', '18'],
        }
        knobs[name] = numbers[name]
      } else if (/^"[^"]+"( \| "[^"]+"){1,9}$/.test(type))
        knobs[name] = type.split(' | ').map((v) => JSON.parse(v))
      if (Object.keys(knobs).length >= 6) break
    }
  const lab = c.example
    .slice(c.example.indexOf('export function'))
    .replace(
      'function ' + c.name + 'Example()',
      'function Live(settings:{values:Record<string,any>})',
    )
    .replace(
      new RegExp(tag + '(?=\\s|/|>)'),
      tag +
        Object.keys(knobs)
          .map((k) => ' ' + k + '={settings.values.' + k + '}')
          .join(''),
    )
  writeFileSync(
    'generated/pages/' + c.name + '.tsx',
    text +
      '\n' +
      lab +
      '\nexport const knobs=' +
      JSON.stringify(knobs) +
      '\nexport const sources=' +
      JSON.stringify(raw) +
      '\n',
  )
}
const blocks = examples
  .filter(
    (e) =>
      ts.isFunctionDeclaration(e) &&
      e.getSourceFile().fileName.startsWith('demos/blocks') &&
      e.name.text.endsWith('BlockExample'),
  )
  .map((e) => e.name.text.replace(/Example$/, ''))
const blockSources = Object.fromEntries(blocks.map((name) => [name, exampleFor(name)]))
const items = blockGroups.flatMap((g) => g.items)
if (
  new Set(blockGroups.map((g) => g.id)).size !== blockGroups.length ||
  new Set(items.map((b) => b.slug)).size !== items.length ||
  JSON.stringify(items.map((b) => b.name + 'Block').sort()) !== JSON.stringify([...blocks].sort())
)
  throw new Error('Block catalog must match the exported examples one-to-one')
mkdirSync('generated/blocks', { recursive: true })
for (const group of blockGroups) {
  if (!/^[a-z][a-z0-9-]*$/.test(group.id) || !group.items.length)
    throw new Error('Invalid block group: ' + group.id)
  const code = {}
  for (const b of group.items) {
    if (
      !/^[a-z][a-z0-9-]*$/.test(b.slug) ||
      ![group.zh, group.en, b.zh, b.en, b.desc, b.help, b.note, b.guide].every(Boolean)
    )
      throw new Error('Invalid block metadata: ' + b.name)
    const key = b.name + 'Block'
    const raw = blockSources[key]
    const { used, icons } = sampleModules.get(key)
    b.components = [...used]
    b.icons = icons.map((tag) => iconKeys.get(tag))
    if (icons.length && !used.has('Icon')) b.components.push('Icon')
    if (b.components.some((name) => !entries.some((e) => e.name === name)))
      throw new Error('Unknown component in ' + key)
    if (/\bt\(/.test(snippet(raw, 'en'))) throw new Error('Untranslated block ' + key)
    code[key] = raw
  }
  // Package checks, runnable previews and copy buttons all use the same TSX.
  writeFileSync(
    'generated/blocks/' + group.id + '.tsx',
    moduleText(
      Object.keys(code).map((name) => ({ name })),
      '../../',
    ) +
      '\nexport const sources=' +
      JSON.stringify(code) +
      '\n',
  )
}
writeFileSync('generated/blocks.json', JSON.stringify(blockSources))
writeFileSync('generated/block-index.json', JSON.stringify(blockGroups))
// The main documentation site imports this catalog for its own search.
writeFileSync(
  'generated/site-blocks.json',
  JSON.stringify({ version: meta.version, groups: blockGroups }) + '\n',
)
