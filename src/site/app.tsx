import { derived, effect, nextTick, onCleanup } from 'bingox'
import {
  ArrowIcon,
  BoxIcon,
  CodeIcon,
  DownIcon,
  GridIcon,
  LanguageIcon,
  LayersIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from '@bingox/ui/icons'
import {
  active,
  components,
  dark,
  drawer,
  pageUrl,
  groups,
  label,
  links,
  locale,
  pageEntry,
  route,
  search,
  syncPage,
  t,
  url,
  version,
  type Entry,
} from './state'
import { followLink, href, navigate, readLocation } from './navigation'
import { matchBlocks, blockPath, type BlockItem } from './block-data'
import { Blocks, BlockSidebar } from './blocks'
import { Overview } from './overview'
import { focusSection, samplesFor } from './gallery'
import { Detail, Guide, Design, Theme } from './docs'

function Github() {
  return (
    <a
      href="https://github.com/ClarkPgOne/bingox-ui"
      rel="noopener noreferrer"
      target="_blank"
      class="square github"
      title="BingoX UI · GitHub"
      aria-label="BingoX UI · GitHub"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.12.79-.24.79-.55v-2.16c-3.22.7-3.9-1.37-3.9-1.37-.53-1.33-1.29-1.68-1.29-1.68-1.05-.72.08-.71.08-.71 1.16.09 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.74.4-1.26.73-1.55-2.57-.3-5.28-1.29-5.28-5.74 0-1.27.45-2.3 1.19-3.11-.12-.29-.52-1.47.11-3.06 0 0 .97-.32 3.19 1.19a11.1 11.1 0 0 1 5.8 0c2.21-1.51 3.19-1.19 3.19-1.19.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.11 0 4.47-2.71 5.44-5.3 5.73.42.36.79 1.06.79 2.15v3.16c0 .31.21.67.8.55A11.6 11.6 0 0 0 12 .7Z" />
      </svg>
    </a>
  )
}

function Nav() {
  return (
    <nav aria-label={t('站点导航', 'Site navigation')}>
      {links.map(([slug, zh, en]) => (
        <a href={pageUrl(slug)} aria-current={active() === slug ? 'page' : undefined}>
          {t(zh, en)}
        </a>
      ))}
    </nav>
  )
}
function Header() {
  return (
    <header class="topbar">
      <button
        class="square nav-toggle"
        aria-label={t('展开导航', 'Open navigation')}
        aria-expanded={drawer.value}
        onClick={() => (drawer.value = !drawer.value)}
      >
        <MenuIcon size={20} />
      </button>
      <a class="logo" href={pageUrl('')} aria-label="BingoX UI">
        <img
          src={dark.value ? './bingox-inverse.svg' : './bingox.svg'}
          width="33"
          height="33"
          alt=""
        />
        <span>BingoX UI</span>
        <small>v{version}</small>
      </a>
      <Nav />
      <div class="tools">
        <button
          class="site-search"
          aria-label={t('搜索组件', 'Search components')}
          onClick={() => (search.value = true)}
        >
          <SearchIcon size={17} />
          <span>{t('搜索组件、区块…', 'Find components, blocks…')}</span>
          <kbd>⌘ K</kbd>
        </button>
        <button
          class="square"
          title={t('切换到英文', '切换到中文')}
          aria-label={t('切换到英文', 'Switch to Chinese')}
          onClick={() => navigate(href(route.value, locale.value === 'zh' ? 'en' : 'zh') + location.search)}
        >
          <LanguageIcon size={20} />
        </button>
        <button
          class="square"
          aria-label={dark.value ? t('浅色模式', 'Light mode') : t('深色模式', 'Dark mode')}
          title={dark.value ? t('浅色模式', 'Light mode') : t('深色模式', 'Dark mode')}
          onClick={() => (dark.value = !dark.value)}
        >
          {dark.value ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        </button>
        <i />
        <Github />
      </div>
    </header>
  )
}

function Group(p: { group: (typeof groups)[number] }) {
  const [key, zh, en, GroupIcon] = p.group
  let expanded = true
  const items = components.filter((e) => e.category === key)
  effect(() => {
    if (pageEntry()?.category === key) expanded = true
  })
  return (
    <section class="group">
      <button onClick={() => (expanded = !expanded)} aria-expanded={expanded}>
        <GroupIcon size={16} />
        {t(zh.length === 2 ? zh + '组件' : zh, en)}
        <small>{items.length}</small>
        <DownIcon size={14} />
      </button>
      {expanded && (
        <div>
          {items.map((e) => (
            <a href={url(e)} aria-current={pageEntry() === e ? 'page' : undefined}>
              {e.name}
              <span>{t(e.zh, '')}</span>
            </a>
          ))}
        </div>
      )}
    </section>
  )
}

function Sidebar() {
  // Keep the same list and its scroll position while switching pages within a section.
  let showBlocks = false
  effect(() => {
    showBlocks = active() === 'blocks'
  })
  return (
    <div>
      {drawer.value && (
        <button
          class="shade"
          aria-label={t('收起导航', 'Close navigation')}
          onClick={() => (drawer.value = false)}
        />
      )}
      <aside
        class={drawer.value ? 'sidebar visible' : 'sidebar'}
        aria-label={
          showBlocks
            ? t('区块导航', 'Block navigation')
            : t('组件导航', 'Component navigation')
        }
        onClick={(e) => {
          if ((e.target as Element).closest('a')) drawer.value = false
        }}
      >
        <Nav />
        {showBlocks ? (
          <BlockSidebar />
        ) : (
          <>
            <a
              class="overview-link"
              href={pageUrl('')}
              aria-current={route.value === '' ? 'page' : undefined}
            >
              <GridIcon size={17} />
              {t('组件总览', 'Overview')}
            </a>
            {groups.map((group) => (
              <Group group={group} />
            ))}
          </>
        )}
      </aside>
    </div>
  )
}

const aliases: Record<string, string> = {
  Dialog: 'modal 弹窗 模态框 对话框',
  Drawer: 'sheet 侧滑',
  Select: 'combobox multiselect 下拉框 多选框',
  Pagination: '分页器 页码 翻页',
  PinInput: 'otp 验证码',
  Loading: 'spin spinner 旋转',
  Toast: 'snackbar 提示条',
  Table: 'datagrid 数据表格 表头',
  FormList: '动态表单 数组',
  Toggle: '切换按钮',
  ImagePreviewGroup: 'lightbox 灯箱',
  Chart: '图表 柱状图 折线图 环形图 bar donut line',
  Marquee: '滚动字幕 跑马灯',
  TimeRangePicker: '时间段',
  NavigationMenu: '导航栏',
  VisuallyHidden: 'sr-only 无障碍 读屏',
}
function Search() {
  let query = ''
  let cursor = 0
  type Match = { block: BlockItem } | { entry: Entry; example?: Entry['variants'][number] }
  const matches = derived(() => {
    const keywords = query.trim().toLowerCase().split(/\s+/)
    const found: Extract<Match, { entry: Entry }>[] = []
    const demos: Match[] = []
    for (const entry of components) {
      const category = groups.find((g) => g[0] === entry.category)
      const names = [
        entry.name,
        entry.zh,
        entry.category,
        category?.[1],
        category?.[2],
        aliases[entry.name],
        ...entry.params.map((p) => p.name),
      ]
        .join(' ')
        .toLowerCase()
      if (keywords.every((word) => names.includes(word))) found.push({ entry })
      else
        for (const example of samplesFor(entry)) {
          const haystack = names + ' ' + example.zh + ' ' + example.en.toLowerCase()
          if (keywords.every((word) => haystack.includes(word))) demos.push({ entry, example })
        }
    }
    const exact = found.filter(({ entry }) =>
      [entry.name.toLowerCase(), entry.zh].includes(query.trim().toLowerCase()),
    )
    const blocks = query.trim() ? matchBlocks(query).map((block) => ({ block })) : []
    return exact.length ? exact : [...found, ...blocks, ...demos]
  })
  function visit(match: Match) {
    search.value = false
    const target =
      'block' in match ? pageUrl(blockPath(match.block.slug)) : url(match.entry, match.example?.slug)
    navigate(target)
  }
  function keyboard(e: KeyboardEvent) {
    if (e.isComposing || !matches.length) return
    if (e.key === 'Enter') {
      e.preventDefault()
      visit(matches[cursor])
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      cursor = (cursor + matches.length + (e.key === 'ArrowUp' ? -1 : 1)) % matches.length
      nextTick().then(() =>
        document
          .querySelector('.matches [aria-selected=true]')
          ?.scrollIntoView({ block: 'nearest' }),
      )
    }
  }
  function show(el: HTMLDialogElement) {
    queueMicrotask(() => {
      if (el.isConnected) el.showModal()
    })
    onCleanup(() => el.close())
  }
  return (
    <dialog
      ref={show}
      class="finder"
      aria-label={t('搜索组件', 'Search components')}
      onCancel={() => (search.value = false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) search.value = false
      }}
    >
      <div>
        <label>
          <SearchIcon size={22} />
          <input
            autofocus
            role="combobox"
            aria-controls="matches"
            aria-expanded="true"
            aria-activedescendant={matches.length ? 'result' + cursor : undefined}
            placeholder={t('搜索组件、区块或示例', 'Search components, blocks or examples')}
            aria-label={t('搜索组件', 'Search components')}
            bind:value={query}
            onInput={() => (cursor = 0)}
            onKeyDown={keyboard}
          />
          <button onClick={() => (search.value = false)}>Esc</button>
        </label>
        <div class="matches" role="listbox" id="matches" aria-label={t('搜索结果', 'Results')}>
          {matches.map((item, i) => (
            <button
              role="option"
              id={'result' + i}
              tabindex="-1"
              aria-selected={i === cursor}
              onClick={() => visit(item)}
            >
              {'block' in item ? (
                <>
                  <LayersIcon size={17} />
                  <span>{t(item.block.zh, item.block.en) + t(' · 业务区块', ' · Block')}</span>
                </>
              ) : (
                <>
                  {item.example ? <CodeIcon size={17} /> : <BoxIcon size={17} />}
                  <span>
                    {label(item.entry)}
                    {item.example && ' · ' + t(item.example.zh, item.example.en)}
                  </span>
                </>
              )}
              <ArrowIcon size={16} />
            </button>
          ))}
          {!matches.length && (
            <p>{t('没有匹配的结果，请换个关键词。', 'No matches. Try a different keyword.')}</p>
          )}
        </div>
      </div>
    </dialog>
  )
}

function renderPage(slug: string) {
  if (slug.startsWith('blocks/')) return <Blocks />
  const item = pageEntry()
  if (item) return <Detail entry={item} />
  switch (slug) {
    case '':
      return <Overview />
    case 'guide':
      return <Guide />
    case 'blocks':
      return <Blocks />
    case 'design':
      return <Design />
    case 'theme':
      return <Theme />
    default:
      return (
        <div class="document">
          <h1>404</h1>
          <a href={pageUrl('')}>{t('返回组件总览', 'Back to components')}</a>
        </div>
      )
  }
}

function Shell() {
  // Components read the document language when they mount, before effects run.
  document.documentElement.lang = t('zh-CN', 'en')
  return (
    <div class="site">
      <a
        class="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        {t('跳至正文', 'Skip to content')}
      </a>
      <Header />
      <Sidebar />
      <main id="content" tabindex="-1">
        {renderPage(route.value)}
      </main>
      {search.value && <Search />}
    </div>
  )
}

function focusPage() {
  const current = document.querySelector('.sidebar [aria-current=page]:not(nav a)')
  if (
    current &&
    (current.getBoundingClientRect().bottom > innerHeight ||
      current.getBoundingClientRect().top < 70)
  )
    current.scrollIntoView({ block: 'nearest' })
  if (!focusSection()) {
    window.scrollTo(0, 0)
    document.getElementById('content')?.focus({ preventScroll: true })
  }
}
export function App() {
  syncPage()
  function change() {
    const current = readLocation(locale.value)
    locale.value = current.lang
    route.value = current.slug
    drawer.value = search.value = false
    nextTick().then(focusPage)
  }
  function key(e: KeyboardEvent) {
    if (
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === 'k' &&
      !document.querySelector('dialog[open]')
    ) {
      e.preventDefault()
      drawer.value = false
      search.value = true
    } else if (e.key === 'Escape') drawer.value = false
  }
  const initial = requestAnimationFrame(() => focusSection())
  document.addEventListener('click', followLink)
  window.addEventListener('popstate', change)
  window.addEventListener('bx-doc-navigation', change)
  window.addEventListener('hashchange', change)
  window.addEventListener('keydown', key)
  onCleanup(() => {
    cancelAnimationFrame(initial)
    document.removeEventListener('click', followLink)
    window.removeEventListener('popstate', change)
    window.removeEventListener('bx-doc-navigation', change)
    window.removeEventListener('hashchange', change)
    window.removeEventListener('keydown', key)
  })
  return <div>{locale.value === 'zh' ? <Shell /> : <Shell />}</div>
}
