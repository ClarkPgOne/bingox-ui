import { snippet } from '../src/site/snippet.ts'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import ts from 'typescript'

const read = (path) => readFileSync(path, 'utf8')
writeFileSync(
  'lib/QR-LICENSE.txt',
  read('LICENSE').replace('2026 ClarkPgOne', '2009 Kazuhiko Arase'),
)
const entries = JSON.parse(read('src/site/entries.json'))
const sources = [
  'examples',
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
  visit(demo)
  return (
    'import { ' +
    [...used].join(', ') +
    " } from '@bingox/ui'\nimport '@bingox/ui/style.css'\n\n" +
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
writeFileSync('lib/components.json', JSON.stringify(meta, localize, 2) + '\n')
copyFileSync('lib/components.json', 'public/components.json')
copyFileSync('src/ui/style.css', 'lib/style.css')
console.log('Generated examples and declarations for ' + components.length + ' components')
