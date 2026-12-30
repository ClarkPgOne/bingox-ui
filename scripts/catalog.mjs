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

function exampleFor(name) {
  const demo = examples.find((s) => ts.isFunctionDeclaration(s) && s.name.text === name + 'Example')
  if (!demo) throw new Error('Missing example for ' + name)
  const used = new Set()
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText()
      if (/^[A-Z]/.test(tag)) used.add(tag)
    }
    ts.forEachChild(node, visit)
  }
  if (demo.getText().includes('createToasts(')) used.add('createToasts')
  visit(demo)
  const framework = used.delete('For') ? "import { For } from 'bingox'\n" : ''
  return (
    'import { ' +
    [...used].join(', ') +
    " } from '@bingox/ui'\nimport '@bingox/ui/style.css'\n" +
    framework +
    '\n' +
    demo.getText()
  )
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
      external: ['bingox'],
      bundle: true,
      minify: true,
      write: false,
    })
    return {
      ...entry,
      params,
      gzipBytes: gzipSync(outputFiles[0].contents).length,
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
for (const item of components) {
  const slugs = item.variants.map((v) => v.slug)
  if (slugs.includes('') || new Set(slugs).size !== slugs.length)
    throw new Error('Invalid example URL for ' + item.name)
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
  JSON.stringify(meta, (key, value) => (key === 'example' ? undefined : value)),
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
copyFileSync('lib/components.json', 'public/components.json')
copyFileSync('src/ui/style.css', 'lib/style.css')
console.log('Generated examples and declarations for ' + components.length + ' components')

// Compile only the overview examples up front. Component routes import their
// own examples and matching source together, from the very same declarations.
mkdirSync('generated/pages', { recursive: true })
function moduleText(list, root) {
  const used = new Set()
  const framework = new Set()
  const bodies = list.map(({ example }) => {
    const [, names, extra, body] = example.match(
      /^import \{ (.*?) \} from .*?\n.*?\n((?:import .*?\n)*)\n([^]*)$/,
    )
    if (extra) framework.add(extra)
    names
      .split(', ')
      .filter(Boolean)
      .forEach((n) => used.add(n))
    return body
  })
  return (
    "import {t} from '" +
    root +
    "src/site/state'\nimport {" +
    [...used].join(',') +
    "} from '" +
    root +
    "src/ui'\n" +
    [...framework].join('') +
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
      else if (name === 'icon' && type.includes('"search"'))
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
    b.components = raw.match(/^import \{ (.*?) \}/)[1].split(', ')
    if (b.components.some((name) => !entries.some((e) => e.name === name)))
      throw new Error('Unknown component in ' + key)
    if (/\bt\(/.test(snippet(raw, 'en'))) throw new Error('Untranslated block ' + key)
    code[key] = raw
  }
  // Package checks, runnable previews and copy buttons all use the same TSX.
  writeFileSync(
    'generated/blocks/' + group.id + '.tsx',
    moduleText(
      Object.values(code).map((example) => ({ example })),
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
  'public/blocks.json',
  JSON.stringify({ version: meta.version, groups: blockGroups }) + '\n',
)
