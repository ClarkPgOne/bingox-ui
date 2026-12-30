import type { PageHead } from '../../vendor/head/index.js'
import type catalog from '../../generated/catalog.json'
import type groups from '../../generated/block-index.json'

export const site = 'https://ui.bingox.tech/'
export type Language = 'zh' | 'en'
type Component = (typeof catalog.components)[number]
type Group = (typeof groups)[number]
export type Doc = {
  title: string
  description: string
  component?: Component
  group?: Group
  block?: Group['items'][number]
}

export function directory(slug: string, language: Language) {
  return (language === 'en' ? '/en/' : '/') + (slug ? slug + '/' : '')
}

// The static generator and the browser use the same names, summaries and canonical URLs.
export function directoryIndex(components: Component[], categories: Group[], language: Language) {
  const zh = language === 'zh'
  const pages = new Map<string, Doc>()
  function add(slug: string, page: Doc) {
    if (pages.has(slug)) throw new Error('Duplicate documentation path ' + slug)
    pages.set(slug, page)
  }
  add('', {
    title: zh ? '组件总览' : 'Components',
    description: zh
      ? '浏览 BingoX UI 的 ' + components.length + ' 个组件，查看交互示例、属性类型和键盘操作。'
      : 'Explore ' +
        components.length +
        ' BingoX UI components with interactive examples, typed properties and keyboard controls.',
  })
  add('guide', {
    title: zh ? '快速开始' : 'Get started',
    description: zh
      ? '安装 BingoX UI，在 TypeScript 和 JSX 项目中引入样式和第一个按钮。'
      : 'Install BingoX UI, import the stylesheet and add your first button to a TypeScript and JSX project.',
  })
  add('design', {
    title: zh ? '设计规范' : 'Design guidelines',
    description: zh
      ? '了解 BingoX UI 的基础色、文字层级、间距和图标使用规范。'
      : 'Review the colors, typography, spacing and icon conventions used by BingoX UI.',
  })
  add('theme', {
    title: zh ? '主题定制' : 'Theme editor',
    description: zh
      ? '调整主色、圆角和控件密度，预览浅色和深色主题并导出 CSS 变量。'
      : 'Customize colors, corner radii and density, preview light and dark themes and export CSS variables.',
  })
  add('blocks', {
    title: zh ? '业务区块' : 'Blocks',
    description: zh
      ? '按场景查找可复用的 BingoX UI 业务区块，查看实现代码及所需组件。'
      : 'Browse reusable BingoX UI layouts by task, with source code and component references.',
  })
  for (const component of components) {
    const title = zh ? component.name + ' ' + component.zh : component.name
    add('components/' + component.name.toLowerCase(), {
      component,
      title,
      description: zh
        ? title + '。' + component.desc + ' 查看用法示例、API 和键盘操作。'
        : title + ' examples and API. ' + component.en,
    })
  }
  for (const group of categories) {
    add('blocks/category/' + group.id, {
      group,
      title: zh ? group.zh + '区块' : group.en + ' blocks',
      description: zh
        ? group.zh + '示例包括' + group.items.map((b) => b.zh).join('、') + '。'
        : group.en + ' examples include ' + group.items.map((b) => b.en).join(', ') + '.',
    })
    for (const block of group.items)
      add('blocks/' + block.slug, {
        group,
        block,
        title: zh ? block.zh + '区块' : block.en + ' block',
        description: zh ? block.zh + '。' + block.desc : block.en + '. ' + block.help,
      })
  }
  return pages
}

export function docHead(slug: string, language: Language, page?: Doc): PageHead {
  const lang = language === 'en' ? 'en' : 'zh-CN'
  if (!page) return { title: '404 · BingoX UI', lang, robots: 'noindex' }
  const url = (locale: Language) => new URL(directory(slug, locale), site).href
  const canonical = url(language)
  return {
    title: page.title + ' · BingoX UI',
    description: page.description,
    canonical,
    lang,
    alternates: { 'zh-CN': url('zh'), en: url('en'), 'x-default': url('zh') },
    openGraph: {
      type: page.component || page.block ? 'article' : 'website',
      siteName: 'BingoX UI',
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
    twitter: { card: 'summary' },
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': page.component || page.block ? 'TechArticle' : 'WebPage',
      name: page.title,
      headline: page.title,
      description: page.description,
      url: canonical,
      inLanguage: lang,
      isPartOf: { '@type': 'WebSite', name: 'BingoX UI', url: site },
    },
  }
}
