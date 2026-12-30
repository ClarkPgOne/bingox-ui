import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { escapeHtml as esc, prerender, renderDocument, type Page } from '../vendor/head/index.js'
import { site, directory, directoryIndex, docHead, type Doc, type Language } from '../src/site/seo'
import { propDetails } from '../src/site/api'
import { snippet } from '../src/site/snippet'
import type catalog from '../generated/catalog.json'
import type groups from '../generated/block-index.json'

const read = (name: string) => JSON.parse(readFileSync('generated/' + name + '.json', 'utf8'))
const code = (text: string) => '<pre><code>' + esc(text) + '</code></pre>'

// Keep the non-interactive document useful without loading the example runtime.
function* documents(): Generator<Page> {
  const { components, version }: typeof catalog = read('catalog')
  const categories: typeof groups = read('block-index')
  const sources: Record<string, string> = read('sources')
  const blocks: Record<string, string> = read('blocks')
  for (const language of ['zh', 'en'] as const) {
    const pages = directoryIndex(components, categories, language)
    const t = (zh: string, en: string) => (language === 'zh' ? zh : en)
    function link(slug: string, text?: string, locale: Language = language) {
      const target = pages.get(slug)
      if (!target) throw Error('Broken documentation link ' + slug)
      return '<a href=".' + directory(slug, locale) + '">' + esc(text ?? target.title) + '</a>'
    }
    const list = (slugs: string[]) =>
      '<ul>' + slugs.map((slug) => '<li>' + link(slug) + '</li>').join('') + '</ul>'
    const componentUrl = (name: string) => 'components/' + name.toLowerCase()

    function article(slug: string, page: Doc) {
      const { component: item, block, group } = page
      if (item) {
        const examples = [
          { name: item.name, zh: '基础用法', en: 'Basic', usage: item.usage, slug: 'basic' },
          ...item.variants,
        ]
        const rows = item.params
          .map((prop) => {
            const info = propDetails(item.name, prop.name, prop.type)
            return (
              '<tr><th scope="row">' +
              esc(prop.name) +
              '</th><td><code>' +
              esc(prop.type) +
              '</code></td><td>' +
              esc(t(...info.description)) +
              '</td></tr>'
            )
          })
          .join('')
        return (
          '<h2>' +
          t('使用示例', 'Examples') +
          '</h2>' +
          examples
            .map(
              (example) =>
                '<section id="example-' +
                esc(example.slug) +
                '"><h3>' +
                esc(example[language]) +
                '</h3><p>' +
                esc(example.usage[language]) +
                '</p>' +
                code(snippet(sources[example.name], language)) +
                '</section>',
            )
            .join('') +
          '<h2 id="api">API</h2><div class="api"><table><thead><tr><th>' +
          t('属性 / 事件', 'Prop / event') +
          '</th><th>' +
          t('类型', 'Type') +
          '</th><th>' +
          t('说明', 'Description') +
          '</th></tr></thead><tbody>' +
          rows +
          '</tbody></table></div>' +
          '<h2 id="keyboard">' +
          t('键盘与无障碍', 'Keyboard and accessibility') +
          '</h2><p>' +
          esc(t(item.a11y, item.keyboard)) +
          '</p>' +
          '<h2 id="import">' +
          t('按需引入', 'Import on demand') +
          '</h2>' +
          code('import { ' + item.name + " } from '@bingox/ui'\nimport '@bingox/ui/style.css'")
        )
      }
      if (block && group)
        return (
          link('blocks/category/' + group.id) +
          '<p>' +
          esc(t(block.note, block.guide)) +
          '</p>' +
          list(block.components.map(componentUrl)) +
          code(snippet(blocks[block.name + 'Block'], language))
        )
      if (group) return list(group.items.map((b) => 'blocks/' + b.slug))
      if (slug === 'blocks') return list(categories.map((g) => 'blocks/category/' + g.id))
      if (slug === 'guide') {
        const file = 'bingox-ui-' + version + '.tgz'
        return (
          '<h2>' +
          t('安装组件包', 'Install the package') +
          '</h2><a download href="./' +
          file +
          '">' +
          file +
          '</a>' +
          code('npm install ./' + file) +
          '<h2>' +
          link('components/button') +
          '</h2>' +
          code(snippet(sources.Button, language))
        )
      }
      if (slug === 'theme')
        return (
          code(':root {\n  --bx-accent: #1d5ecb;\n  --bx-radius: 6px;\n}') +
          '<p>' +
          t(
            '在组件样式之后引入主题变量。',
            'Load these overrides after the component stylesheet.',
          ) +
          '</p>' +
          link('components/configprovider')
        )
      if (slug === 'design')
        return list(['components/icon', 'components/typography', 'components/space', 'theme'])
      return list(components.map((item) => componentUrl(item.name)))
    }
    for (const [slug, page] of pages) {
      const nav = ['', 'guide', 'blocks', 'design', 'theme'].map((s) => link(s)).join(' ')
      const alternate = link(slug, t('English', '中文'), t('en', 'zh') as Language)
      const body =
        '<main class="static-doc"><nav><strong>BingoX UI</strong>' +
        nav +
        alternate +
        '</nav><article><h1>' +
        esc(page.title) +
        '</h1><p>' +
        esc(page.description) +
        '</p>' +
        article(slug, page) +
        '</article></main>'
      yield { path: directory(slug, language), head: docHead(slug, language, page), body }
    }
  }
}

export function seoPages(): Plugin {
  return {
    name: 'bingox-ui-documentation',
    enforce: 'post',
    generateBundle(_, bundle) {
      const entry = bundle['index.html']
      if (entry?.type !== 'asset') this.error('Missing documentation entry')
      const template = String(entry.source)
      const files = prerender(template, site, documents())
      for (const [fileName, html] of files) {
        const depth = fileName.split('/').length - 1
        const source = fileName.endsWith('.html')
          ? html.replace('<head>', '<head><base href="' + ('../'.repeat(depth) || './') + '">')
          : html
        if (fileName === 'index.html') entry.source = source
        else this.emitFile({ type: 'asset', fileName, source })
      }
      const source = renderDocument(
        '<!doctype html><html><head><meta charset="utf-8"><!--bx-head--></head><body><!--bx-content--></body></html>',
        docHead('404', 'en'),
        '<main><h1>404</h1><a href="/">BingoX UI</a></main>',
      )
      this.emitFile({ type: 'asset', fileName: '404.html', source })
    },
    configurePreviewServer(server) {
      const root = join(server.config.root, server.config.build.outDir)
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0] ?? '/'
        if (!/^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]*$/.test(path)) return next()
        const { pathname, search } = new URL(req.url ?? '/', 'http://localhost')
        if (!existsSync(join(root, pathname, 'index.html'))) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
          return res.end(readFileSync(join(root, '404.html')))
        }
        if (!pathname.endsWith('/')) {
          res.writeHead(308, { Location: pathname + '/' + search })
          return res.end()
        }
        next()
      })
    },
  }
}
