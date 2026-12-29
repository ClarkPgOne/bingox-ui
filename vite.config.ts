import { defineConfig } from 'vite'
import bingox from '@bingox/vite-plugin'

export default defineConfig(({ mode }) => {
  const library = mode === 'library'
  return {
    base: './',
    plugins: [bingox()],
    publicDir: library ? false : 'public',
    build: library
      ? {
          outDir: 'lib',
          emptyOutDir: false,
          lib: { entry: 'src/ui/index.ts', formats: ['es'], fileName: () => 'index.js' },
          rollupOptions: { external: /^bingox(\/|$)/ },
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
