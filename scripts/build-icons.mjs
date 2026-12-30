import { copyFileSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { corePaths, paths } from '../lib/icon-paths.js'
import { extendedBuckets, iconBucket } from '../src/ui/icon-bucket.ts'
import { iconComponentName } from '../src/site/icon-import.ts'

// One source of geometry. Direct imports work without tree shaking, even in development.
const folder = 'lib/icons'
mkdirSync(folder, { recursive: true })
const exports = []
const declarations = [
  "import type { IconComponent } from './icon-shape.js'",
  "export type { IconComponent, IconOptions } from './icon-shape.js'",
]
const files = new Set()
for (const [name, path] of Object.entries(paths)) {
  if (!/^[a-z][a-zA-Z0-9]*$/.test(name)) throw new Error('Invalid icon key ' + name)
  const component = iconComponentName(name)
  const module =
    "import { renderIcon } from '../icon-shape.js'\n" +
    'export function ' +
    component +
    '(props) { return renderIcon(props, () => ' +
    JSON.stringify(path) +
    ') }\n' +
    'export default ' +
    component +
    '\n'
  writeFileSync(folder + '/' + name + '.js', module)
  writeFileSync(
    folder + '/' + name + '.d.ts',
    'export { ' + component + ', ' + component + " as default } from '../icons.js'\n",
  )
  files.add(name + '.js')
  files.add(name + '.d.ts')
  exports.push('export { ' + component + " } from './icons/" + name + ".js'")
  declarations.push('export declare const ' + component + ': IconComponent')
}
// Vite preserves the declaration directory. Drop only obsolete generated entry points.
for (const file of readdirSync(folder)) {
  if (/^[a-z][a-zA-Z0-9]*\.(js|d\.ts)$/.test(file) && !files.has(file))
    unlinkSync(folder + '/' + file)
}
writeFileSync('lib/icons.js', exports.join('\n') + '\n')
writeFileSync('lib/icons.d.ts', declarations.join('\n') + '\n')
// Split the fallback for runtime strings. A short list of static imports lets
// bundlers rewrite asset URLs without a per-icon manifest or hundreds of files.
const builtinNames = Object.keys(corePaths)
const bucketCount = Math.ceil(builtinNames.length / 16) + extendedBuckets
const chunks = Array.from({ length: bucketCount }, () => ({}))
for (const [name, path] of Object.entries(paths)) chunks[iconBucket(name, builtinNames)][name] = path
mkdirSync('lib/icon-chunks', { recursive: true })
const loaders = chunks.map((data, i) => {
  const file = 'icon-chunks/' + i + '.js'
  writeFileSync('lib/' + file, 'export default ' + JSON.stringify(data) + '\n')
  return "  () => import('./" + file + "').then(m => m.default)"
})
writeFileSync(
  'lib/icon-chunks.js',
  'export const builtinNames = ' + JSON.stringify(builtinNames) + '\n' +
    'export const iconChunks = [\n' + loaders.join(',\n') + '\n]\n',
)

copyFileSync('scripts/icons-vite.mjs', 'lib/vite.js')
writeFileSync(
  'lib/vite.d.ts',
  `import type { Plugin } from 'vite'
import type { IconName } from './icon.js'
/** Keep built-in control icons and the additional string names supplied by the app. */
export declare function bingoxIcons(include?: readonly IconName[]): Plugin
`,
)
