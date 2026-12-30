import { onCleanup } from 'bingox'
import {
  CloseIcon,
  DownIcon,
  ExpandIcon,
  ListIcon,
  MoonIcon,
  ResetIcon,
  SunIcon,
  UpIcon,
} from '@bingox/ui/icons'
import { Code } from './code'
import { snippet } from './snippet'
import type { Child } from 'bingox'
export type Examples = {
  sources: Record<string, string>
  Live: (p: { values: Record<string, unknown> }) => Child
  knobs: Record<string, string[]>
}
const loaders = import.meta.glob<Examples>('../../generated/pages/*.tsx')
const registry = new Map<string, Examples>()
const sources: Record<string, string> = {}
const demos: Record<string, unknown> = {}
export function loaded(name: string) {
  return registry.get(name)
}
export let iconDocs: typeof import('./icons')
export async function loadExamples(name: string) {
  const [page, icons] = await Promise.all([
    loaders['../../generated/pages/' + name + '.tsx'](),
    name === 'Icon' ? import('./icons') : undefined,
  ])
  if (icons) iconDocs = icons
  registry.set(name, page)
  Object.assign(sources, page.sources)
  Object.assign(demos, page)
  return page
}
export function Example(p: { name: string }) {
  const Demo = demos[p.name + 'Example'] as () => Child
  return <Demo />
}
import { dark, locale, t, themeTokens, url, type Entry } from './state'

type Sample = Entry['variants'][number]
type Page = { entry: Entry; samples: Sample[] }
const singleColumn = new Set([
  'Masonry',
  'FormList',
  'TimeRangePicker',
  'Chart',
  'InputGroup',
  'InfiniteScroll',
  'NavigationMenu',
  'AspectRatioGallery',
  'ImagePreviewGroup',
  'Sidebar',
  'Tour',
  'Table',
  'Grid',
  'Layout',
  'Splitter',
  'Form',
  'Transfer',
  'Descriptions',
  'List',
  'PageHeader',
  'Steps',
])
export function samplesFor(entry: Entry): Sample[] {
  return [
    {
      name: entry.name,
      zh: '基础用法',
      en: 'Basic',
      slug: 'basic',
      usage: entry.usage,
    },
    ...entry.variants,
  ]
}
const exampleId = (s: Sample) => 'example-' + s.slug

// Section links share the canonical component URL.
export function focusSection() {
  const query = new URLSearchParams(location.search)
  const slug = query.get('example')
  const id = slug ? 'example-' + slug : query.get('section')
  if (!id) return false
  const section = document.getElementById(id)
  if (!section?.matches('.detail-content .sample, .detail-content > h2')) return false
  section.scrollIntoView({ block: 'start' })
  section.focus({ preventScroll: true })
  return true
}
function follow(e: MouseEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return
  if ((e.currentTarget as HTMLAnchorElement).href === location.href) {
    e.preventDefault()
    focusSection()
  }
}

export function Contents(p: Page) {
  const headings = [
    ...(p.entry.name === 'Icon'
      ? [{ id: 'icons', name: t('图标库', 'Icon library'), href: url(p.entry) + '?section=icons' }]
      : []),
    ...p.samples.map((s) => ({
      id: exampleId(s),
      name: t(s.zh, s.en),
      href: url(p.entry, s.slug),
    })),
    ...[
      ['api', 'API'],
      ['keyboard', t('键盘与无障碍', 'Accessibility')],
      ['import', t('按需引入', 'Import')],
    ].map(([id, name]) => ({ id, name, href: url(p.entry) + '?section=' + id })),
  ]
  let current = headings[0].id
  let open = false
  function track(nav: HTMLElement) {
    const controller = new AbortController()
    const { signal } = controller
    let frame = 0
    const nodes: HTMLElement[] = []
    function highlight(id: string) {
      if (current === id) return
      current = id
      // Keep the highlighted link visible in short desktop windows without scrolling the page.
      const list = nav.querySelector<HTMLElement>('#section-list')
      if (!list?.clientHeight || list.scrollHeight <= list.clientHeight) return
      const link = list.querySelector<HTMLElement>('[data-target="' + id + '"]')
      if (!link) return
      const bounds = list.getBoundingClientRect()
      const item = link.getBoundingClientRect()
      if (item.top < bounds.top) list.scrollTop += item.top - bounds.top
      if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom
    }
    function update() {
      frame = 0
      if (!nodes.length) return
      const threshold =
        document.querySelector('.topbar')!.getBoundingClientRect().bottom +
        Math.min(150, innerHeight * 0.21)
      const focused = document.activeElement?.closest('.sample, .detail-content > h2')
      const wanted = nodes.find((node) => node === focused)
      if (wanted) {
        const box = wanted.getBoundingClientRect()
        if (box.bottom > threshold && box.top < innerHeight - 40) {
          highlight(wanted.id)
          return
        }
      }
      if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
        highlight('import')
        return
      }
      let visible = nodes[0]
      for (const node of nodes) {
        const top = node.getBoundingClientRect().top
        if (top > threshold) break
        // Side-by-side examples share a row. Prefer the first unless one has focus.
        if (node.offsetTop !== visible.offsetTop) visible = node
      }
      highlight(visible.id)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function outside(e: Event) {
      if (!nav.contains(e.target as Node)) open = false
      schedule()
    }
    const observer = new ResizeObserver(schedule)
    queueMicrotask(() => {
      if (signal.aborted || !nav.isConnected) return
      for (const h of headings) {
        const element = document.getElementById(h.id)
        if (element) nodes.push(element)
      }
      observer.observe(nav.parentElement!)
      schedule()
    })
    window.addEventListener('scroll', schedule, { passive: true, signal })
    window.addEventListener('resize', schedule, { signal })
    document.addEventListener('focusin', outside, { signal })
    document.addEventListener('pointerdown', outside, { signal })
    onCleanup(() => {
      controller.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
    })
  }
  return (
    <nav
      class="contents"
      ref={track}
      data-open={open ? '' : undefined}
      aria-label={t('本页目录', 'On this page')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          open = false
          ;(e.currentTarget as HTMLElement).querySelector('button')?.focus()
        }
      }}
    >
      <strong>{t('本页目录', 'On this page')}</strong>
      <button
        class="contents-toggle"
        type="button"
        aria-controls="section-list"
        aria-expanded={open}
        onClick={() => (open = !open)}
      >
        <ListIcon size={16} />
        {t('本页目录', 'On this page')}
        <span>{headings.find((h) => h.id === current)?.name}</span>
        {open ? <UpIcon size={15} /> : <DownIcon size={15} />}
      </button>
      <div id="section-list">
        {headings.map((item) => (
          <a
            href={item.href}
            data-target={item.id}
            aria-current={current === item.id ? 'location' : undefined}
            onClick={(e) => {
              open = false
              follow(e)
            }}
          >
            {item.name}
          </a>
        ))}
      </div>
    </nav>
  )
}

function ExampleCard(p: { entry: Entry; sample: Sample }) {
  const item = p.sample
  const id = exampleId(item)
  const title = t(item.zh, item.en)
  const refs = {} as {
    container: HTMLElement
    panel: HTMLDivElement
    window: HTMLDialogElement
    expand: HTMLButtonElement
  }
  let sequence = 0
  let alternate = false
  let expanded = false
  function preview(_revision: number) {
    return <Example name={item.name} />
  }
  // Keep one live instance, including form values and focusable controls, when enlarging.
  function toggle() {
    const modal = refs.window
    if (modal.open) {
      modal.close()
      return
    }
    refs.container.style.minHeight = refs.container.offsetHeight + 'px'
    modal.append(refs.panel)
    expanded = true
    modal.showModal()
    modal.scrollTop = 0
    refs.expand.focus({ preventScroll: true })
  }
  function restore() {
    if (!refs.container.isConnected) return
    refs.container.insertBefore(refs.panel, refs.window)
    refs.container.style.removeProperty('min-height')
    expanded = false
    refs.expand.focus({ preventScroll: true })
  }
  onCleanup(() => {
    if (refs.window?.open) refs.window.close()
  })
  return (
    <section
      class="sample"
      id={id}
      data-name={item.name}
      tabindex="-1"
      aria-labelledby={id + '-title'}
      ref={(el) => {
        refs.container = el
      }}
    >
      <div
        class="sample-body"
        ref={(el) => {
          refs.panel = el
        }}
      >
        <header class="sample-heading">
          <div class="sample-bar">
            <h3 id={id + '-title'}>
              <a
                href={url(p.entry, item.slug)}
                tabindex={expanded ? -1 : undefined}
                onClick={follow}
                title={t('定位到此示例', 'Link to this example')}
              >
                {title}
              </a>
            </h3>
            <button
              type="button"
              class="square"
              aria-label={t('重置示例', 'Reset example')}
              title={t('重置示例', 'Reset example')}
              onClick={() => sequence++}
            >
              <ResetIcon size={15} />
            </button>
            <button
              type="button"
              class="square"
              aria-label={t('切换示例主题', 'Toggle example theme')}
              title={t('切换示例主题', 'Toggle example theme')}
              aria-pressed={alternate}
              onClick={() => (alternate = !alternate)}
            >
              {dark.value !== alternate ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            </button>
            <button
              type="button"
              class="square"
              ref={(el) => {
                refs.expand = el
              }}
              aria-haspopup="dialog"
              aria-expanded={expanded}
              aria-label={
                expanded ? t('关闭预览', 'Close preview') : t('放大预览', 'Expand preview')
              }
              title={expanded ? t('关闭预览', 'Close preview') : t('放大预览', 'Expand preview')}
              onClick={toggle}
            >
              {expanded ? <CloseIcon size={16} /> : <ExpandIcon size={16} />}
            </button>
          </div>
          <p>{item.usage[locale.value]}</p>
        </header>
        <div
          class="stage"
          style={alternate ? themeTokens(!dark.value) : {}}
          data-bx-theme={alternate ? (dark.value ? 'light' : 'dark') : undefined}
        >
          <div>{preview(sequence)}</div>
        </div>
        <Code
          sampleId={id}
          text={snippet(sources[item.name as keyof typeof sources], locale.value)}
        />
      </div>
      <dialog
        class="preview-window"
        ref={(el) => {
          refs.window = el
        }}
        aria-label={title}
        onClose={restore}
        onClick={(e) => {
          if (e.currentTarget === e.target) refs.window.close()
        }}
      />
    </section>
  )
}

export function Gallery(p: Page) {
  const rows: Sample[][] = []
  // Keep responsive layout demos wide enough to cross their container breakpoint.
  const wide = (item: Sample) => singleColumn.has(p.entry.name) || item.name === 'FieldResponsive'
  for (const item of p.samples) {
    const row = rows.at(-1)
    if (!row || row.length === 2 || wide(row[0]) || wide(item)) rows.push([item])
    else row.push(item)
  }
  return (
    <section class="example-gallery" aria-labelledby="demo">
      <h2 id="demo" tabindex="-1">
        {t('使用示例', 'Examples')}
        <span>{p.samples.length}</span>
      </h2>
      {rows.map((row) => (
        <div class="example-row">
          {row.map((item) => (
            <ExampleCard entry={p.entry} sample={item} />
          ))}
        </div>
      ))}
    </section>
  )
}
