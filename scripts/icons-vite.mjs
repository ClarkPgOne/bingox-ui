// Shipped as lib/vite.js. Only touch this installation, including in a monorepo.
import { fileURLToPath } from 'node:url'
import { corePaths, paths } from './icon-paths.js'
import { iconCategories } from './icon-catalog.js'

const local = (file) => fileURLToPath(new URL(file, import.meta.url)).replaceAll('\\', '/')
const geometry = local('./icon-paths.js')
const catalog = local('./icon-catalog.js')
const chunks = local('./icon-chunks.js')

export function bingoxIcons(include = []) {
  const selected = { ...corePaths }
  for (const name of include) {
    if (!Object.hasOwn(paths, name)) throw new Error('Unknown BingoX UI icon: ' + name)
    selected[name] = paths[name]
  }
  const groups = iconCategories
    .map((group) => ({
      ...group,
      icons: group.icons.filter(([name]) => Object.hasOwn(selected, name)),
    }))
    .filter((group) => group.icons.length)
  return {
    name: 'bingox-ui:icons',
    enforce: 'pre',
    // Keep the data modules visible to Vite in dev as well as in production.
    config: () => ({ optimizeDeps: { exclude: ['@bingox/ui'] } }),
    load(id) {
      const file = id.split('?')[0].replaceAll('\\', '/')
      if (file === chunks)
        return "import { paths } from './icon-paths.js'; export const builtinNames = []; export const iconChunks = [() => paths]"
      if (file === geometry)
        return 'export const paths = ' + JSON.stringify(selected) + '; export const corePaths = paths; export const qrPaths = paths'
      if (file === catalog) return 'export const iconCategories = ' + JSON.stringify(groups)
    },
  }
}
