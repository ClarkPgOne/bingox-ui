import { effect, derived, nextTick, onCleanup, type Child } from 'bingox'
import { Button, Empty, Input, Pagination, type IconComponent } from '../ui'
import {
  BoxIcon,
  CodeIcon,
  DownIcon,
  EditIcon,
  ExternalIcon,
  FileIcon,
  FolderIcon,
  GridIcon,
  LayersIcon,
  LeftIcon,
  MessageIcon,
  ResetIcon,
  SearchIcon,
  SettingsIcon,
  TableIcon,
  UserIcon,
} from '@bingox/ui/icons'
import { Code } from './code'
import { iconComponentName } from './icon-import'
import { locale, route, t, pageUrl } from './state'
import { snippet } from './snippet'
import {
  blockGroups,
  blockList,
  blockPath,
  categoryPath,
  findBlock,
  findCategory,
  matchBlocks,
  type BlockItem,
} from './block-data'

type Examples = { sources: Record<string, string> } & Record<string, () => Child>
const loaders = import.meta.glob<Examples>('../../generated/blocks/*.tsx')
const icons: Record<string, IconComponent> = {
  admin: GridIcon,
  account: UserIcon,
  forms: EditIcon,
  team: LayersIcon,
  analytics: TableIcon,
  commerce: BoxIcon,
  billing: FileIcon,
  content: FolderIcon,
  system: SettingsIcon,
  support: MessageIcon,
}
function BlockGroup(p: { group: (typeof blockGroups)[number] }) {
  const g = p.group
  const GroupIcon = icons[g.id]
  let expanded = false
  const current = () =>
    findCategory(route.value)?.id === g.id || findBlock(route.value)?.group.id === g.id
  effect(() => {
    if (current() || (route.value === 'blocks' && g.id === 'admin')) expanded = true
  })
  return (
    <section class="group block-group">
      <div class="block-heading">
        <a
          href={pageUrl(categoryPath(g.id))}
          aria-current={route.value === categoryPath(g.id) ? 'page' : undefined}
        >
          <GroupIcon size={16} />
          {t(g.zh, g.en)}
          <small>{g.items.length}</small>
        </a>
        <button
          aria-label={t(g.zh, g.en)}
          aria-expanded={expanded}
          onClick={() => (expanded = !expanded)}
        >
          <DownIcon size={14} />
        </button>
      </div>
      {expanded && (
        <div>
          {g.items.map((item) => (
            <a
              href={pageUrl(blockPath(item.slug))}
              aria-current={route.value === blockPath(item.slug) ? 'page' : undefined}
            >
              {t(item.zh, item.en)}
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
export function BlockSidebar() {
  return (
    <div class="block-nav">
      <a
        class="overview-link"
        href={pageUrl('blocks')}
        aria-current={route.value === 'blocks' ? 'page' : undefined}
      >
        <LayersIcon size={17} />
        {t('全部区块', 'All blocks')}
        <small>{blockList.length}</small>
      </a>
      {blockGroups.map((group) => (
        <BlockGroup group={group} />
      ))}
    </div>
  )
}
// A changed step or an active filter can remove the control that triggered
// the update. Keep keyboard navigation within this preview when that happens.
function keepPreviewFocus(root: HTMLElement) {
  const selector = 'button:enabled, input:enabled:not([type=hidden]), textarea:enabled, a[href]'
  const controls = () =>
    Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
      (el) =>
        el.tabIndex >= 0 && el.getClientRects().length && !el.closest('[inert],[aria-hidden=true]'),
    )
  function remember(event: Event) {
    const current = document.activeElement
    if (!(current instanceof HTMLElement) || !root.contains(current)) return
    if (event.type === 'click' && event.target instanceof Node && !current.contains(event.target))
      return
    const before = controls()
    const index = before.indexOf(current)
    if (index < 0) return
    setTimeout(() => {
      if (!root.isConnected || document.activeElement !== document.body) return
      if (current.isConnected && current.matches(':enabled') && current.getClientRects().length)
        return
      const after = controls()
      const next = after[index] ?? after.at(-1) ?? root
      next.focus({ preventScroll: true })
    }, 0)
  }
  root.addEventListener('click', remember, true)
  root.addEventListener('submit', remember, true)
  onCleanup(() => {
    root.removeEventListener('click', remember, true)
    root.removeEventListener('submit', remember, true)
  })
}

function Block(p: { item: BlockItem; single?: boolean }) {
  const b = p.item
  const key = b.name + 'Block'
  let code = false,
    revision = 0,
    failed = false
  let loaded: Examples | undefined
  let disposed = false
  function load() {
    failed = false
    loaders['../../generated/blocks/' + b.group.id + '.tsx']()
      .then((page) => {
        if (!disposed) loaded = page
      })
      .catch(() => {
        if (!disposed) failed = true
      })
  }
  onCleanup(() => {
    disposed = true
  })
  load()
  function preview(module: Examples, _revision: number) {
    const Demo = module[key + 'Example']
    return <Demo />
  }
  return (
    <section class="block-demo" data-block={b.slug}>
      <div class="block-intro">
        <div>
          {p.single ? (
            <a class="inline-link" href={pageUrl(categoryPath(b.group.id))}>
              {t(b.group.zh, b.group.en)}
            </a>
          ) : (
            <h2>
              <a href={pageUrl(blockPath(b.slug))}>
                {t(b.zh, b.en)} <ExternalIcon size={14} />
              </a>
            </h2>
          )}
          <p>{t(b.desc, b.help)}</p>
        </div>
        <span class="block-actions">
          <Button
            variant="default"
            size="sm"
            icon={CodeIcon}
            disabled={!loaded}
            onClick={() => (code = !code)}
          >
            {code ? t('收起代码', 'Hide code') : t('查看代码', 'View code')}
          </Button>
          <Button
            variant="text"
            size="sm"
            icon={ResetIcon}
            disabled={!loaded}
            label={t('重置预览', 'Reset preview')}
            onClick={() => revision++}
          />
        </span>
      </div>
      <div class="block-live" tabindex="-1" ref={keepPreviewFocus}>
        {loaded ? (
          preview(loaded, revision)
        ) : failed ? (
          <Button variant="default" onClick={load}>
            {t('加载失败，重试', 'Load failed. Retry')}
          </Button>
        ) : (
          <span role="status">{t('正在加载示例…', 'Loading example…')}</span>
        )}
      </div>
      {loaded && code && <Code text={snippet(loaded.sources[key], locale.value)} />}
      {(p.single || code) && (
        <div class="block-notes">
          <strong>{t('接入说明', 'Integration')}</strong>
          <p>{t(b.note, b.guide)}</p>
          {b.icons.length > 0 && (
            <p>
              {t('按需引入 ', 'Imported icons ')}
              <code>{b.icons.map(iconComponentName).join(', ')}</code>
              {t('。复制时保留顶部的图标导入。', '. Keep these imports when copying the block.')}
            </p>
          )}
          <div>
            {b.components.map((name) => (
              <a href={pageUrl('components/' + name.toLowerCase())}>{name}</a>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
export function Blocks() {
  const selected = findBlock(route.value)
  const category = findCategory(route.value)
  if (selected)
    return (
      <article class="document blocks-page">
        <a class="trail" href={pageUrl('blocks')}>
          <LeftIcon size={14} />
          {t('全部区块', 'All blocks')}
        </a>
        <h1>{t(selected.zh, selected.en)}</h1>
        <p class="intro">
          {t(
            '本地交互示例，重置可恢复初始数据。',
            'Local preview. Reset to restore the original data.',
          )}
        </p>
        <Block item={selected} single />
        <h2>{t('同类区块', 'Related blocks')}</h2>
        <div class="block-tabs">
          {selected.group.items
            .filter((b) => b.slug !== selected.slug)
            .map((b) => (
              <a href={pageUrl(blockPath(b.slug))}>{t(b.zh, b.en)}</a>
            ))}
        </div>
      </article>
    )
  if (!category && route.value !== 'blocks')
    return (
      <article class="document">
        <h1>404</h1>
        <a href={pageUrl('blocks')}>{t('返回业务区块', 'Back to blocks')}</a>
      </article>
    )
  let query = '',
    page = 1
  const size = 6
  const matches = derived(() => matchBlocks(query, category?.id))
  const pages = () => Math.ceil(matches.length / size)
  function paginate(value: number) {
    page = value
    nextTick().then(() => {
      const start = document.querySelector<HTMLElement>('.block-results')
      start?.focus({ preventScroll: true })
      start?.scrollIntoView({ block: 'start' })
    })
  }
  return (
    <article class="document blocks-page">
      <div class="block-top">
        <h1>
          {t('业务区块', 'Blocks')} <small>{blockList.length}</small>
        </h1>
        <div class="block-search">
          <Input
            icon={SearchIcon}
            clearable
            label={t('搜索区块', 'Search blocks')}
            placeholder={t('搜索场景、区块或组件名', 'Find a block or component')}
            value={query}
            onUpdateValue={(v) => {
              page = 1
              query = v
            }}
          />
        </div>
      </div>
      <p class="intro">
        {t(
          '点击区块名称单独预览，展开代码可复制 TSX。所有操作均在本页模拟。',
          'Open a block by title or expand its code to copy the TSX. All data stays on this page.',
        )}
      </p>
      <div class="block-tabs">
        <a href={pageUrl('blocks')} aria-current={!category ? 'page' : undefined}>
          {t('全部', 'All')}
        </a>
        {blockGroups.map((g) => (
          <a href={pageUrl(categoryPath(g.id))} aria-current={g === category ? 'page' : undefined}>
            {t(g.zh, g.en)}
          </a>
        ))}
      </div>
      <div class="block-results" tabindex="-1">
        <span aria-live="polite">
          {(category ? t(category.zh, category.en) + ' · ' : '') +
            matches.length +
            t(' 个区块', ' blocks')}
        </span>
        {pages() > 1 && (
          <Pagination
            label={t('区块分页', 'Block pages')}
            size="sm"
            simple
            value={page}
            pages={pages()}
            onUpdateValue={paginate}
          />
        )}
      </div>
      {matches.slice((page - 1) * size, page * size).map((item) => (
        <Block item={item} />
      ))}
      {!matches.length && (
        <Empty title={t('没有匹配的区块', 'No matching blocks')}>
          <Button variant="default" onClick={() => (query = '')}>
            {t('清空搜索', 'Clear search')}
          </Button>
        </Empty>
      )}
      {pages() > 1 && (
        <div class="block-pager">
          <Pagination
            label={t('更多区块', 'More blocks')}
            size="sm"
            pages={pages()}
            value={page}
            onUpdateValue={paginate}
          />
        </div>
      )}
    </article>
  )
}
