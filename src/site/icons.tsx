import { derived, nextTick, onCleanup } from 'bingox'
import { Button, Checkbox, Input, Pagination, Segmented, Select, Space } from '../ui'
import { iconCategories, paths, searchIcons, type IconMatch } from '@bingox/ui'
import { renderIcon } from '../ui/icon-shape'
import {
  CheckIcon,
  CodeIcon,
  CopyIcon,
  DownloadIcon,
  ExternalIcon,
  ResetIcon,
  SearchIcon,
} from '@bingox/ui/icons'
import { Code, copy } from './code'
import { iconImport } from './icon-import'
import { t } from './state'

const iconNames = Object.keys(paths)
// The path registry is append-only. Keep this release's range separate from search order.
const additions = new Set(iconNames.slice(554, 1054))

export function IconLibrary() {
  const groups = [
    { value: '', label: t('全部', 'All') },
    ...iconCategories.map((group) => ({ value: group.id, label: t(group.zh, group.en) })),
  ]
  const size = 42
  let query = ''
  let category = ''
  let newOnly = false
  let page = 1
  let format = 'import'
  let copied = ''
  let fallback = ''
  let request = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const results = derived(() => {
    const matches = searchIcons(query, category)
    return newOnly ? matches.filter((item) => additions.has(item.name)) : matches
  })
  const pages = derived(() => Math.ceil(results.length / size))
  const visible = derived(() => results.slice((page - 1) * size, page * size))

  function dismiss() {
    request++
    clearTimeout(timer)
    copied = ''
    fallback = ''
  }
  onCleanup(dismiss)
  function filter(text: string, group: string, recent = newOnly) {
    dismiss()
    query = text
    category = group
    newOnly = recent
    page = 1
  }
  function paginate(next: number) {
    dismiss()
    page = next
    nextTick().then(() => {
      const start = document.querySelector<HTMLElement>('#icons')
      start?.focus({ preventScroll: true })
      start?.scrollIntoView({ block: 'start' })
    })
  }
  async function pick(item: IconMatch) {
    dismiss()
    const id = request
    const text =
      format === 'import'
        ? iconImport(item.name)
        : format === 'code'
          ? '<Icon name="' + item.name + '" />'
          : item.name
    const ok = await copy(text)
    if (request !== id) return
    if (!ok) {
      fallback = text
      nextTick().then(() =>
        document.querySelector<HTMLTextAreaElement>('.icon-fallback textarea')?.select(),
      )
      return
    }
    copied = item.name
    timer = setTimeout(dismiss, 1800)
  }
  return (
    <>
      <h2 id="icons" tabindex="-1">
        {t('图标库', 'Icon library')}
        <span aria-live="polite" aria-atomic="true">
          {results.length}
        </span>
      </h2>
      <section class="icons" aria-labelledby="icons">
        <div class="icon-tools">
          <div
            class="icon-query"
            onKeyDown={(e) => {
              if (!e.isComposing && e.key === 'Escape' && query) {
                e.preventDefault()
                filter('', category)
              }
            }}
          >
            <Input
              label={t('搜索图标', 'Search icons')}
              placeholder={t(
                '搜索图标名称或关键词，如「购物车」或 cart',
                'Search by icon name or keyword, e.g. cart',
              )}
              autocomplete="off"
              icon={SearchIcon}
              clearable
              value={query}
              onUpdateValue={(value) => filter(value, category)}
            />
          </div>
          <div class="icon-category-select">
            <Select
              label={t('图标分类', 'Icon category')}
              options={groups}
              value={category}
              onUpdateValue={(value) => filter(query, value)}
            />
          </div>
          <Segmented
            label={t('复制内容', 'Copy format')}
            options={[
              { value: 'import', label: t('按需引入', 'Import'), icon: DownloadIcon },
              { value: 'code', label: 'JSX', icon: CodeIcon },
              { value: 'name', label: t('复制名称', 'Copy name'), icon: CopyIcon },
            ]}
            value={format}
            onUpdateValue={(value) => {
              dismiss()
              format = value
            }}
          />
        </div>
        <div class="icon-hint">
          <Checkbox value={newOnly} onUpdateValue={(value) => filter(query, category, value)}>
            {t('只看新增', 'New only')} ({additions.size})
          </Checkbox>
          <span>
            {format === 'import'
              ? t(
                  '点击图标复制独立导入语句和 JSX，只引入选中的图标。',
                  'Select an icon to copy its individual import and JSX.',
                )
              : format === 'code'
                ? t(
                    '复制 <Icon name="…" />，按名称自动加载图标，支持运行时切换。',
                    'Copy <Icon name="…" /> to load and switch icons by name.',
                  )
                : t(
                    '只复制名称，可用于 Button、Input 等组件的 icon 属性。',
                    'Copy just the name for the icon prop on Button, Input and other components.',
                  )}
          </span>
        </div>
        <div class="icon-categories" role="group" aria-label={t('图标分类', 'Icon categories')}>
          {groups.map((g) => (
            <button
              type="button"
              aria-pressed={category === g.value}
              onClick={() => filter(query, g.value)}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div class="icon-notice" role="status">
          {copied && (
            <span>
              <CheckIcon size={16} />
              {t('已复制 ', 'Copied ') + copied}
            </span>
          )}
          {fallback && (
            <label class="icon-fallback">
              {t('请手动复制', 'Copy manually')}
              <textarea
                readonly
                rows={format === 'import' ? 4 : 1}
                value={fallback}
                onFocus={(e) => e.currentTarget.select()}
              />
            </label>
          )}
        </div>
        {results.length ? (
          <div class="icon-grid">
            {visible.map((item) => (
              <button
                type="button"
                class="icon-tile"
                title={item.name + t(' · ' + item.zh, '')}
                data-icon={item.name}
                data-copied={copied === item.name ? '' : undefined}
                onClick={() => pick(item)}
              >
                {/* This dedicated gallery browses every path. Load one index, not many per-name chunks. */}
                {renderIcon({ size: 25 }, () => paths[item.name])}
                {t(item.zh, '') && <span>{item.zh}</span>}
                <code>{item.name}</code>
              </button>
            ))}
          </div>
        ) : (
          <div class="icon-no-results">
            <SearchIcon size={26} />
            <strong>{t('没有匹配的图标', 'No icons found')}</strong>
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                filter('', '', false)
                document.querySelector<HTMLInputElement>('.icon-query input')?.focus()
              }}
            >
              {t('清空筛选', 'Clear filters')}
            </Button>
          </div>
        )}
        <div class="icon-foot">
          <a href="./lucide-LICENSE.txt" target="_blank" rel="noopener">
            {t('图标许可', 'Icon licenses')} <ExternalIcon size={12} />
          </a>
          {pages > 1 && (
            <Pagination
              label={t('图标分页', 'Icon pages')}
              pages={pages}
              size="sm"
              value={page}
              onUpdateValue={paginate}
            />
          )}
        </div>
      </section>
    </>
  )
}

function OrderStatus() {
  let done = false
  return (
    <Space>
      <Input
        icon={done ? 'packageCheck' : 'shoppingCart'}
        label={t('订单号', 'Order number')}
        defaultValue="BX-2026"
      />
      <Button icon={done ? ResetIcon : CheckIcon} onClick={() => (done = !done)}>
        {done ? t('重置', 'Reset') : t('确认订单', 'Confirm order')}
      </Button>
    </Space>
  )
}

export function IconImports(p: { bytes: number }) {
  return (
    <div class="icon-import-guide">
      <h3>{t('固定图标', 'Individual icons')}</h3>
      <p>
        {t(
          '图形固定时，直接引入对应的图标组件。即使像「自定义大小」那样实时调整尺寸，或切换文字颜色，也只需要这一个图标。',
          'Import a fixed icon directly. Changing its size or color at runtime still needs only one icon, as shown in Live icon scaling and Inherited color.',
        )}
      </p>
      <Code text={iconImport('shoppingCart')} />
      <p>
        {t(
          '使用 Vite 等支持移除未使用导出的打包工具时，也可以一次导入多个图标。两种写法都支持 size、label 和继承文字颜色。',
          'When your bundler supports tree shaking, you can also import several icons together. Both forms support size, label and inherited text color.',
        )}
      </p>
      <Code
        text={`import { SearchIcon, ShoppingCartIcon } from '@bingox/ui/icons'

export function Toolbar() {
  return <div><SearchIcon size={16} /><ShoppingCartIcon size={20} label="Cart" /></div>
}`}
      />
      <h3>{t('组件和业务区块', 'Components and blocks')}</h3>
      <p>
        {t(
          '固定图标直接传组件引用，如 icon={SearchIcon}。按钮的 loadingIcon、菜单的 icons 和列表项的 icon 都支持这种写法。控件负责设置图标尺寸。若按钮只有图标，记得给按钮设置 label。',
          'Pass an imported component directly, as in icon={SearchIcon}. Button loadingIcon, Menu icons and list item icons also accept component references. Controls set the size. Give icon-only buttons an accessible label.',
        )}
      </p>
      <Code
        text={`import { Button, Input, Space } from '@bingox/ui'
import { PlusIcon, SearchIcon } from '@bingox/ui/icons'
import '@bingox/ui/style.css'

export function ProjectActions() {
  return (
    <Space>
      <Input icon={SearchIcon} label="${t('搜索项目', 'Search projects')}" />
      <Button icon={PlusIcon}>${t('新建项目', 'New project')}</Button>
    </Space>
  )
}`}
      />
      <h3>{t('开发时按组件引入', 'Component subpaths in development')}</h3>
      <p>
        {t(
          '生产构建可以继续从 @bingox/ui 导入。Vite 开发服务器可能预打包根入口的全部导出，包括 paths。使用单组件和单图标路径，开发时也能跳过整套图库。两种入口共用缓存。',
          'Keep using @bingox/ui in production. The Vite dev server may prebundle every root export, including paths. Individual component and icon paths keep the full set out of development requests too. Both entry styles share one cache.',
        )}
      </p>
      <Code
        text={`import Button from '@bingox/ui/components/Button'
import Input from '@bingox/ui/components/Input'
import SearchIcon from '@bingox/ui/icons/search'
import '@bingox/ui/style.css'

export function SearchField() {
  return (
    <div>
      <Input icon={SearchIcon} label="${t('搜索项目', 'Search projects')}" />
      <Button icon={SearchIcon}>${t('搜索', 'Search')}</Button>
    </div>
  )
}`}
      />
      <h3>{t('动态切换', 'Switching icons')}</h3>
      <p>
        {t(
          '无需额外配置。点击「确认订单」后，按钮在两个已导入的组件之间同步切换。输入框按名称从购物车切换为已确认的包裹。可以先修改订单号，切换图标会保留输入内容。',
          'No extra configuration is needed. Confirm the order to switch the button between two imported icons immediately. The input switches from shoppingCart to packageCheck by name. Edit the order number first to see that the value is preserved.',
        )}
      </p>
      <div class="icon-switch-demo">
        <OrderStatus />
      </div>
      <Code
        text={`import { Button, Input, Space } from '@bingox/ui'
import { CheckIcon, ResetIcon } from '@bingox/ui/icons'
import '@bingox/ui/style.css'

export function OrderStatus() {
  let done = false
  return (
    <Space>
      <Input
        icon={done ? 'packageCheck' : 'shoppingCart'}
        label={"${t('订单号', 'Order number')}"}
        defaultValue="BX-2026"
      />
      <Button icon={done ? ResetIcon : CheckIcon} onClick={() => (done = !done)}>
        {done ? "${t('重置', 'Reset')}" : "${t('确认订单', 'Confirm order')}"}
      </Button>
    </Space>
  )
}`}
      />
      <p>
        {t(
          '在 Vite 等支持代码分割的构建中，首次使用某个字符串名称时，会异步加载它所在的小分包。相同分包共享请求，加载后再次切换无需等待。图标加载期间保留原尺寸。需要立即显示时，直接传入图标组件。',
          'With code splitting enabled, as in a standard Vite build, the first use of a name loads a small chunk asynchronously. Controls share the request and reuse cached paths. The SVG keeps its size while loading. Use imported components for instant rendering.',
        )}
      </p>
      <h3>{t('按名称显示独立图标', 'Standalone icons by name')}</h3>
      <p>
        {t(
          'Icon 支持全部 ' + iconNames.length.toLocaleString('en-US') + ' 个名称。入口经 gzip 压缩后约 ',
          'Icon accepts all ' + iconNames.length.toLocaleString('en-US') + ' names. Its gzipped entry is about ',
        )}
        <strong>{(p.bytes / 1024).toFixed(2)} KiB</strong>
        {t(
          '，不含按需分包、BingoX 和公共 CSS。显式使用 paths 会引入完整路径表。searchIcons 和 iconCategories 会引入搜索数据。单文件构建可能合并所有分包。',
          ', excluding lazy chunks, BingoX and shared CSS. Using paths explicitly includes the complete geometry. searchIcons and iconCategories include search data. A single-file build may inline all chunks.',
        )}
      </p>
      <Code
        text={`import { Icon } from '@bingox/ui'
import '@bingox/ui/style.css'

export function OrderIcon(p: { delivered: boolean }) {
  return (
    <Icon
      name={p.delivered ? 'packageCheck' : 'clock'}
      label={p.delivered ? '${t('已送达', 'Delivered')}' : '${t('配送中', 'In transit')}'}
    />
  )
}`}
      />
      <h3>{t('限定可用名称并同步加载（可选）', 'Restrict names for synchronous loading (optional)')}</h3>
      <p>
        {t(
          '只有在需要限定名称范围并同步加载时，才需要使用 bingoxIcons()。它会关闭按名称分包，将 54 个基础图标和指定扩展图标放入同步名称表。未列出的扩展图标无法按名称显示或搜索，独立导入不受影响。',
          'Use bingoxIcons() only to restrict names and load them synchronously. It replaces lazy chunks with the 54 base icons and the listed extensions. Other extended names are unavailable through string props and search. Direct imports are unaffected.',
        )}
      </p>
      <Code
        lang="TS"
        text={`import { defineConfig } from 'vite'
import bingox from '@bingox/vite-plugin'
import { bingoxIcons } from '@bingox/ui/vite'

export default defineConfig({
  plugins: [bingox(), bingoxIcons(['shoppingCart', 'packageCheck'])],
})`}
      />
    </div>
  )
}
