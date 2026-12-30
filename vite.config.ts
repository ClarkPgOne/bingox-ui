import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import bingox from '@bingox/vite-plugin'
import { seoPages } from './scripts/seo'

// Both the docs and consumers use the same generated name loader.
const chunks = './icon-chunks.js'
export default defineConfig(({ mode, isPreview }) => {
  const library = mode === 'library'
  return {
    base: './',
    appType: isPreview ? 'mpa' : 'spa',
    plugins: [bingox(), !library && seoPages()],
    resolve: {
      alias: library ? [] : [
        { find: chunks, replacement: fileURLToPath(new URL('./lib/icon-chunks.js', import.meta.url)) },
      ],
    },
    publicDir: library ? false : 'public',
    build: library
      ? {
          outDir: 'lib',
          emptyOutDir: false,
          lib: {
            entry: {
              index: 'src/ui/index.ts',
              'icon-catalog': 'src/ui/icon-catalog.ts',
              'icon-shape': 'src/ui/icon-shape.tsx',
              'icon-paths': 'src/ui/icon-paths.ts',
            },
            formats: ['es'],
            fileName: (_, name) => name + '.js',
          },
          rollupOptions: {
            // Keep fixed glyphs in their public modules so each path is emitted just once.
            external: [chunks, /^bingox(\/|$)/, /^@bingox\/ui\/icons\//],
            output: {
              paths(id) {
                if (id.endsWith('/icon-chunks.js')) return chunks
                return id.startsWith('@bingox/ui/icons/') ? '.' + id.slice('@bingox/ui'.length) + '.js' : id
              },
            },
          },
        }
      : {
          rollupOptions: {
            output: {
              manualChunks(id) {
                if (id.endsWith('/generated/sources.json')) return 'sources'
                if (id.includes('/src/site/demos/')) return 'demos'
                if (id.includes('/src/ui/') || id.endsWith('/src/site/state.ts')) return 'ui'
                if (id.endsWith('/generated/catalog.json')) return 'catalog'
              },
            },
          },
        },
  }
})
