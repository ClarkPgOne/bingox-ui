import { derived, nextTick } from 'bingox'
import { Icon } from '../ui'
import * as original from './examples'
import * as added from './showcase'
import { Assembly } from './assembly'
import { previews, captions } from './previews'
import './previews/overview.css'
import { components, groups, label, saved, save, t, url, type Entry } from './state'

const demos = { ...original, ...added }
const demoCount = components.reduce((sum, item) => sum + 1 + item.variants.length, 0)

export function Example(p: { name: string }) {
  const Demo = demos[(p.name + 'Example') as keyof typeof demos]
  return <Demo />
}

const priority = [
  'Button',
  'Switch',
  'Avatar',
  'Input',
  'Select',
  'Tag',
  'Segmented',
  'Table',
  'Dialog',
  'Pagination',
  'Checkbox',
  'Tabs',
  'Badge',
  'Rate',
  'Progress',
  'Loading',
  'Radio',
  'Icon',
  'Message',
  'Dropdown',
  'Typography',
  'Card',
  'Grid',
  'Flex',
  'Space',
  'Layout',
  'Divider',
  'Breadcrumb',
  'Tree',
  'Form',
  'Drawer',
  'Notification',
  'Menu',
  'TreeSelect',
  'DateRangePicker',
  'DateTimePicker',
  'ContextMenu',
  'VirtualList',
  'Mentions',
  'HoverCard',
  'Sidebar',
  'Field',
  'Tour',
  'FloatButton',
  'QRCode',
  'Masonry',
  'Menubar',
  'ConfigProvider',
  ...components.map((item) => item.name),
]
const featured = components
  .slice()
  .sort((a, b) => priority.indexOf(a.name) - priority.indexOf(b.name))

function Tile(p: { entry: Entry }) {
  const entry = p.entry
  const id = 'preview-' + entry.name
  const Demo = previews[entry.name + 'Preview']
  const count = entry.variants.length + 1
  let expanded = false
  return (
    <article class="tile" aria-label={label(entry)}>
      <a
        class="tile-link"
        href={url(entry)}
        aria-label={label(entry)}
        aria-describedby={id + '-hint'}
      >
        <h2>
          {entry.name}
          <span>{t(entry.zh, '')}</span>
        </h2>
        <small>
          {count}
          {t(' 个示例', ' examples')}
          <Icon name="arrow" size={15} />
        </small>
        <p id={id + '-hint'}>{t(...(captions[entry.name] ?? [entry.desc, entry.en]))}</p>
      </a>
      <button
        class="mini-toggle"
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => (expanded = !expanded)}
      >
        {expanded ? t('收起', 'Hide') : t('预览', 'Preview')}
        <Icon name={expanded ? 'up' : 'down'} size={14} />
      </button>
      <div class={'mini mini-' + entry.name} id={id}>
        <div>{Demo ? <Demo /> : <Example name={entry.name} />}</div>
      </div>
    </article>
  )
}
export function Overview() {
  let filter = 'all'
  let list = saved('view') === 'list'
  const shown = derived(() =>
    filter === 'all' ? featured : components.filter((item) => item.category === filter),
  )
  function view(next: boolean) {
    if (next === list) return
    // Keep the current component in view when a long grid turns into a list.
    const filters = document.getElementById('components-filter')!
    const top = filters.getBoundingClientRect().bottom
    const first = document.querySelector('.tile')
    const current =
      first && first.getBoundingClientRect().top < top
        ? Array.from(document.querySelectorAll('.tile')).find(
            (el) => el.getBoundingClientRect().bottom > top + 28,
          )
        : null
    list = next
    save('view', next ? 'list' : 'grid')
    if (current) nextTick().then(() => current.scrollIntoView({ block: 'start' }))
  }
  return (
    <div class="overview" id="components-overview">
      <section class="hero">
        <Assembly />
        <div>
          <h1>{t('组件总览', 'Components')}</h1>
          <p>
            <span>
              {components.length}
              {t(' 个 BingoX 原生组件，', ' native BingoX components ')}
            </span>
            <span>
              {t('', 'and ')}
              {demoCount}
              {t(' 组可运行示例。', ' interactive examples.')}
            </span>
          </p>
          <div class="hero-actions">
            <a class="bx-btn bx-btn-primary" href="#/guide">
              {t('快速开始', 'Get started')}
              <Icon name="arrow" size={16} />
            </a>
            <a class="bx-btn bx-btn-default" href="#/theme">
              <Icon name="settings" size={16} />
              {t('定制主题', 'Themes')}
            </a>
          </div>
        </div>
      </section>
      <div class="filters" id="components-filter">
        <div class="categories" role="group" aria-label={t('按类别筛选', 'Filter categories')}>
          {[['all', '全部', 'All'], ...groups].map(([key, zh, en]) => (
            <button
              aria-pressed={filter === key}
              onClick={(e) => {
                const bar = e.currentTarget.closest('.filters')!
                const sticky =
                  bar.getBoundingClientRect().top <=
                  document.querySelector('.topbar')!.getBoundingClientRect().bottom + 1
                filter = key
                if (sticky)
                  document.getElementById('components-list')?.scrollIntoView({ block: 'start' })
                e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })
              }}
            >
              {t(zh, en)}
              {filter === key && <span>{shown.length}</span>}
            </button>
          ))}
        </div>
        <div class="views" role="group" aria-label={t('切换视图', 'Change view')}>
          <button
            title={t('网格视图', 'Grid view')}
            aria-label={t('网格视图', 'Grid view')}
            aria-pressed={!list}
            onClick={() => view(false)}
          >
            <Icon name="grid" size={16} />
          </button>
          <button
            title={t('列表视图', 'List view')}
            aria-label={t('列表视图', 'List view')}
            aria-pressed={list}
            onClick={() => view(true)}
          >
            <Icon name="list" size={17} />
          </button>
        </div>
      </div>
      <section
        id="components-list"
        class={list ? 'tiles rows' : 'tiles'}
        aria-label={t('组件列表', 'Component list')}
      >
        {shown.map((entry) => (
          <Tile entry={entry} />
        ))}
      </section>
    </div>
  )
}
