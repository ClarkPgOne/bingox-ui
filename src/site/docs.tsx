import { blockList } from './block-data'
import { lazy, nextTick, onCleanup } from 'bingox'
import { Button, Radio, Select, Form, Input, Space, Switch } from '../ui'
import {
  ArrowIcon,
  BellIcon,
  CheckIcon,
  DownloadIcon,
  LeftIcon,
  MailIcon,
  PinIcon,
  ResetIcon,
  RightIcon,
} from '@bingox/ui/icons'
import {
  color,
  themeTokens,
  contrast,
  quiet,
  shadow,
  ramp,
  ratio,
  themeJSON,
  applyTheme,
  current,
  defaultRadius,
  components,
  cssTheme,
  dark,
  density,
  label,
  palette,
  radius,
  t,
  pageUrl,
  url,
  version,
  type Entry,
} from './state'
import { Playground } from './lab'
import { Code, copy } from './code'
import { Contents, Gallery, samplesFor, loaded, loadExamples, focusSection, iconDocs } from './gallery'

import { propDetails } from './api'

export function Detail(p: { entry: Entry }) {
  const entry = p.entry
  let ready = !!loaded(entry.name)
  let failed = false
  let active = true
  onCleanup(() => {
    active = false
  })
  async function open() {
    failed = false
    try {
      await loadExamples(entry.name)
      if (!active) return
      ready = true
      await nextTick()
      if (active) focusSection()
    } catch {
      if (active) failed = true
    }
  }
  if (!ready) void open()
  return (
    <div class="detail-loader">
      {ready ? (
        <LoadedDetail entry={entry} />
      ) : failed ? (
        <button class="trail" onClick={open}>
          {t('加载失败，重试', 'Loading failed. Retry')}
        </button>
      ) : (
        <div class="document" role="status">
          {t('正在加载示例…', 'Loading examples…')}
        </div>
      )}
    </div>
  )
}
function LoadedDetail(p: { entry: Entry }) {
  const { IconLibrary, IconImports } = iconDocs ?? {}
  const entry = p.entry
  const index = components.indexOf(entry)
  const prev = components[index - 1],
    next = components[index + 1]
  const samples = samplesFor(entry)
  return (
    <article class="document detail-page">
      <div class="detail-heading">
        <a class="trail" href={pageUrl('')}>
          <LeftIcon size={15} />
          {t('组件总览', 'Components')}
        </a>
        <h1>
          {entry.name} <span>{t(entry.zh, '')}</span>
        </h1>
        <p class="intro">{t(entry.desc, entry.en)}</p>
      </div>
      <Contents entry={entry} samples={samples} />
      <div class="detail-content">
        {entry.name === 'Icon' && <IconLibrary />}
        <Playground entry={entry} />
        <Gallery entry={entry} samples={samples} />
        <h2 id="api" tabindex="-1">
          API
        </h2>
        {entry.params.some((p) => /IconSource|ActionItem|NavLink|ToggleOption/.test(p.type)) && (
          <p>
            <code>IconSource</code>
            {t(
              ' 支持切换已导入的图标组件，也支持传入动态名称。默认按需加载，无需配置图标插件。',
              ' accepts imported components or dynamic names. Icons load on demand without an extra plugin. ',
            )}
            <a class="inline-link" href={pageUrl('components/icon') + '?section=import'}>
              {t('图标引入与打包说明', 'Icon imports and bundle size')}
            </a>
          </p>
        )}
        {entry.params.some((v) => v.name === 'defaultValue') && (
          <p>
            {t(
              '使用 bind:value 让父组件管理状态，或传入 defaultValue 由组件维护初始值。受控用法需同时提供 value 和 onUpdateValue。',
              'Use bind:value for controlled state, equivalent to value and onUpdateValue. Pass defaultValue for internal state.',
            )}
          </p>
        )}
        <div class="api">
          <table>
            <thead>
              <tr>
                <th>{t('属性 / 事件', 'Prop / Event')}</th>
                <th>{t('类型', 'Type')}</th>
                <th>{t('说明', 'Description')}</th>
              </tr>
            </thead>
            <tbody>
              {entry.params.map((prop) => (
                <tr>
                  <td>
                    <code>{prop.name}</code>
                    {propDetails(entry.name, prop.name, prop.type).defaultValue != null && (
                      <small class="api-default">
                        {t('默认 ', 'Default ') +
                          propDetails(entry.name, prop.name, prop.type).defaultValue}
                      </small>
                    )}
                    {prop.required && <small>{t('必填', 'required')}</small>}
                  </td>
                  <td>
                    <code>{prop.type}</code>
                  </td>
                  <td>{t(...propDetails(entry.name, prop.name, prop.type).description)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h2 id="keyboard" tabindex="-1">
          {t('键盘与无障碍', 'Keyboard and accessibility')}
        </h2>
        <p>{t(entry.a11y, entry.keyboard)}</p>
        <h2 id="import" tabindex="-1">
          {t('按需引入', 'Import on demand')}
        </h2>
        {entry.name === 'Icon' ? (
          <IconImports bytes={entry.gzipBytes} />
        ) : (
          <>
            <Code
              text={
                'import { ' + entry.name + " } from '@bingox/ui'\nimport '@bingox/ui/style.css'"
              }
            />
            <p>
              {t(
                '生产构建可直接使用上面的写法。如果 Vite 开发服务器预打包了整个根入口，可用下面的单组件路径。两种写法都无需额外的图标插件。',
                'Use the root import in production. If the Vite dev server prebundles the root entry, use this component subpath instead. Neither form needs an icon plugin.',
              )}
            </p>
            <Code
              text={
                'import ' + entry.name + " from '@bingox/ui/components/" + entry.name +
                "'\nimport '@bingox/ui/style.css'"
              }
            />
            <p>
              {t('单独引入约 ', 'Estimated import size ')}
              <strong>{(entry.gzipBytes / 1024).toFixed(2)} KiB</strong>
              {t(
                '（ESM 入口经 gzip 压缩，不含按需分包、BingoX 运行时和公共 CSS）。当前组件包面向浏览器 DOM 渲染，尚未提供 SSR 入口。',
                ' (gzipped ESM entry, excluding lazy chunks, BingoX and shared CSS). This build targets browser DOM rendering. SSR is not included.',
              )}
            </p>
          </>
        )}
        <a class="inline-link" href={pageUrl('theme')}>
          {t('定制主题变量', 'Customize theme tokens')} <ArrowIcon size={15} />
        </a>
        <div class="neighbors">
          {prev && (
            <a href={url(prev)}>
              <LeftIcon size={16} />
              {label(prev)}
            </a>
          )}
          {next && (
            <a class="next" href={url(next)}>
              {label(next)}
              <RightIcon size={16} />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export function Guide() {
  const file = 'bingox-ui-' + version + '.tgz'
  return (
    <article class="document">
      <h1>{t('快速开始', 'Get started')}</h1>
      <p class="intro">
        {t(
          '在 BingoX 项目中安装组件包，试试第一个响应式按钮。',
          'Add the UI package to BingoX and try a reactive button.',
        )}
      </p>
      <h2>{t('1. 创建项目', '1. Create an app')}</h2>
      <p>
        {t(
          '使用 Node.js 22.18 或更新版本。已有 BingoX 1.7 或 1.8 项目可直接安装。组件包也支持在本地试用 BingoX 1.9.0-dev.1。',
          'Use Node.js 22.18 or later. Existing BingoX 1.7 and 1.8 apps can skip to installation. The package also accepts BingoX 1.9.0-dev.1 for local trials.',
        )}
      </p>
      <Code lang="Shell" text={'npm create bingox@1.8.0 my-app\ncd my-app\nnpm install'} />
      <h2>{t('2. 安装组件包', '2. Install the package')}</h2>
      <p>
        {t(
          '将下载的压缩包放在项目根目录，与 package.json 同级，然后执行安装命令。',
          'Save the archive next to your package.json and run the install command.',
        )}
      </p>
      <a class="bx-btn bx-btn-primary" href={'./' + file} download={file}>
        <DownloadIcon size={16} /> {t('下载组件包', 'Download package')} v{version}
      </a>
      <Code lang="Shell" text={'npm install ./' + file} />
      <h2>{t('3. 使用组件', '3. Use a component')}</h2>
      <p>
        {t(
          '替换 src/main.tsx 的内容。点击按钮时，BingoX 只更新计数文本。',
          'Replace src/main.tsx. Each click updates only the counter text.',
        )}
      </p>
      <Code
        text={
          "import { mount } from 'bingox'\nimport { Button } from '@bingox/ui'\nimport '@bingox/ui/style.css'\n\nfunction App() {\n  let count = 0\n  return <Button onClick={() => count++}>Count {count}</Button>\n}\n\nmount(App, '#app')"
        }
      />
      <Code lang="Shell" text="npm run dev" />
      <h3>{t('组件与区块中的图标', 'Icons in components and blocks')}</h3>
      <p>
        {t(
          '固定图标可直接传给 icon、loadingIcon 或菜单项。复制示例时保留顶部的图标导入。少量已知图标可以直接切换组件引用。接口返回的名称可作为字符串传入，首次使用时自动加载并缓存对应分包，无需图标插件。',
          'Pass imported icons to icon, loadingIcon or menu items. Keep the icon imports when copying examples. Toggle component references for known choices. Names supplied by data load and cache their chunk on first use, with no icon plugin required.',
        )}
        <a class="inline-link" href={pageUrl('components/icon') + '?section=import'}>
          {t(' 查看图标示例和 Vite 配置', ' See icon examples and Vite settings')}
        </a>
      </p>
      <h2>{t('从旧版升级', 'Upgrading')}</h2>
      <p>
        {t(
          '先安装当前版本的组件包，再升级框架和配套工具。执行 npm ls bingox @bingox/ui 核对实际版本并提交锁文件。表格的 columns 与 rows 组合仍然支持，新项目可以选择 dataSource 与 rowKey。',
          'Install the current archive before upgrading BingoX and its tools. Run npm ls bingox @bingox/ui to verify the versions and commit the lockfile. Existing tables can keep columns and rows. Record tables accept dataSource and rowKey.',
        )}
      </p>
      <h2>{t('复用业务区块', 'Using a block')}</h2>
      <p>
        {t(
          '按业务场景或组件名搜索，打开区块名称可查看接入说明和组件 API。点击「查看代码」复制完整 TSX，替换示例数据与回调，再将导出的组件放入页面。示例在浏览器中运行，重置、导航或切换语言都会清空预览数据。',
          'Search by task or component. Open a block for integration notes and component APIs. Select View code to copy its TSX, replace sample data and handlers, then render the exported component. Resetting, navigating or switching languages clears the local preview.',
        )}
      </p>
      <p>
        <a href={pageUrl('blocks')} class="inline-link">
          {t(
            '查看项目看板、订单结算、审批等 ' + blockList.length + ' 个业务区块',
            'Explore ' + blockList.length + ' blocks including kanban, checkout and approvals',
          )}
        </a>
      </p>
      <h2>{t('开发资源', 'Developer resources')}</h2>
      <p>
        {t(
          '组件包包含 TypeScript 声明。组件名称、参数类型、交互示例和键盘说明也可以下载为 JSON。',
          'The package ships TypeScript declarations. Download the component names, props, examples and keyboard guidance in JSON format.',
        )}
      </p>
      <Space gap={16}>
        <a href="./blocks.json" download="blocks.json" class="inline-link">
          <DownloadIcon size={16} /> blocks.json
        </a>
        <a href="./components.json" download="components.json" class="inline-link">
          <DownloadIcon size={16} /> components.json
        </a>
        <a class="inline-link" href={pageUrl('components/button')}>
          {t('查看按钮文档', 'Button documentation')} <ArrowIcon size={15} />
        </a>
      </Space>
    </article>
  )
}

const DesignIconLibrary = lazy(async () => ({ default: (await import('./icons')).IconLibrary }), {
  fallback: () => <p role="status">{t('正在加载图标…', 'Loading icons…')}</p>,
  error: (_, retry) => (
    <Button variant="text" onClick={retry}>{t('重试加载图标', 'Retry loading icons')}</Button>
  ),
})

export function Design() {
  const tones = ['primary', 'success', 'warning', 'danger', 'info', 'text', 'muted', 'line']
  return (
    <article class="document">
      <h1>{t('设计规范', 'Design guidelines')}</h1>
      <p class="intro">
        {t(
          '用一致的颜色、字阶与间距，让用户一眼找到下一步操作。',
          'Use consistent colors, typography and spacing to make the next action clear.',
        )}
      </p>
      <h2>{t('品牌标志', 'Brand mark')}</h2>
      <p>
        {t(
          '字母 B 中的两道留白交叉成 X，分别向右和右下方延伸，以相同的角度逐渐收窄。',
          'Two cuts cross to form an X inside the B. They taper at the same angle toward the right side and the base.',
        )}
      </p>
      <div class="brand-assets">
        {[false, true].map((inverse) => (
          <a
            class={inverse ? 'inverse' : ''}
            href={inverse ? './bingox-inverse.svg' : './bingox.svg'}
            download={inverse ? 'BingoX-UI-inverse.svg' : 'BingoX-UI.svg'}
          >
            <div>
              <img
                src={inverse ? './bingox-inverse.svg' : './bingox.svg'}
                alt=""
                width="48"
                height="48"
              />
              <strong>BingoX UI</strong>
            </div>
            <span>
              {inverse ? t('深色背景', 'On dark') : t('浅色背景', 'On light')}
              <small>
                SVG <DownloadIcon size={15} />
              </small>
            </span>
          </a>
        ))}
      </div>
      <h2>{t('交互色阶', 'Interaction colors')}</h2>
      <ColorScale />
      <h2>{t('控件尺寸', 'Control sizes')}</h2>
      <div class="sizes-demo">
        <Button size="sm" variant="default">
          {t('小号', 'Small')}
        </Button>
        <Button>{t('标准', 'Medium')}</Button>
        <Button size="lg" variant="default">
          {t('大号', 'Large')}
        </Button>
      </div>
      <p>
        {t(
          '标准控件高 38px，紧凑模式高 32px。默认控件、菜单和对话框圆角分别为 6px、8px 和 12px。',
          'Standard controls are 38px high, or 32px in compact mode. Default radii are 6px on controls, 8px on menus and 12px on dialogs.',
        )}
      </p>
      <h2>{t('语义色', 'Semantic colors')}</h2>
      <p>
        {t(
          '主色用于主要操作和选中态。成功、警告和错误状态需要同时提供文字说明。',
          'Reserve the primary color for main actions and selection. Pair every status color with descriptive text.',
        )}
      </p>
      <div class="swatches">
        {tones.map((tone) => (
          <div>
            <i style={{ background: 'var(--bx-' + tone + ')' }} />
            <code>--bx-{tone}</code>
          </div>
        ))}
      </div>
      <a href={pageUrl('theme')} class="inline-link">
        {t('定制主题', 'Customize theme')} <ArrowIcon size={16} />
      </a>
      <h2>{t('字体层级', 'Type scale')}</h2>
      <div class="spec">
        {[32, 24, 16, 14, 12].map((size, i) => (
          <div>
            <code>{size}px</code>
            <span style={{ fontSize: size + 'px', fontWeight: i < 2 ? '650' : '400' }}>
              {t('BingoX 组件库', 'BingoX UI')}
            </span>
          </div>
        ))}
      </div>
      <h2>{t('间距', 'Spacing')}</h2>
      <p>
        {t(
          '以 4px 为基准。相关控件使用 8–12px，独立内容区之间使用 24–32px。',
          'Use a 4px base, 8–12px between related controls, and 24–32px between sections.',
        )}
      </p>
      <div class="spec">
        {[4, 8, 12, 16, 24, 32].map((size) => (
          <div>
            <code>{size}px</code>
            <i style={{ width: size + 'px' }} />
          </div>
        ))}
      </div>
      <DesignIconLibrary />
    </article>
  )
}

function ColorScale() {
  const tones = [
    [3, t('选中底色', 'Selection')],
    [4, t('描边', 'Outline')],
    [5, t('焦点环', 'Focus')],
    [0, t('主色', 'Primary')],
    [1, t('悬停', 'Hover')],
    [2, t('按下', 'Pressed')],
  ] as const
  function shade(index: number) {
    return (dark.value ? current().dark : current().light)[index]
  }
  return (
    <div class="color-scale">
      {tones.map(([i, name]) => (
        <div>
          <span style={{ background: shade(i) }}>{i === 0 && <CheckIcon size={19} />}</span>
          {name}
          <code>{shade(i).toUpperCase()}</code>
        </div>
      ))}
    </div>
  )
}

function ThemeForm() {
  let city = 'sh'
  let email = 'team@example.com'
  let enabled = true
  let frequency = 'now'
  let status = 'idle'
  const clock: { timer?: ReturnType<typeof setTimeout> } = {}
  function cancel() {
    clearTimeout(clock.timer)
    status = 'idle'
  }
  function restore() {
    cancel()
    city = 'sh'
    email = 'team@example.com'
    enabled = true
    frequency = 'now'
  }
  function preview() {
    status = 'loading'
    clock.timer = setTimeout(() => {
      status = 'saved'
      clock.timer = setTimeout(cancel, 1600)
    }, 750)
  }
  onCleanup(() => clearTimeout(clock.timer))
  const cities = [
    { label: t('北京', 'Beijing'), value: 'bj' },
    { label: t('上海', 'Shanghai'), value: 'sh' },
    { label: t('广州', 'Guangzhou'), value: 'gz' },
    { label: t('深圳', 'Shenzhen'), value: 'sz', disabled: true },
  ]
  return (
    <div class="settings-demo" onInput={cancel} onChange={cancel}>
      <div class="settings-title">
        <BellIcon size={18} />
        <strong>{t('通知设置', 'Notifications')}</strong>
        <span>{t('实时预览', 'Preview')}</span>
      </div>
      <Form
        label={t('通知设置预览', 'Notification preview')}
        onSubmit={preview}
        validationMessage={() => t('请填写完整的邮箱地址', 'Enter a valid email address')}
      >
        <div class="settings-city">
          <span>{t('所在城市', 'City')}</span>
          <Select icon={PinIcon} label={t('所在城市', 'City')} options={cities} bind:value={city} />
        </div>
        <div class="settings-email">
          <span>{t('通知邮箱', 'Email')}</span>
          <Input
            type="email"
            icon={MailIcon}
            name="email"
            required
            label={t('通知邮箱', 'Email')}
            bind:value={email}
            placeholder="name@example.com"
          />
        </div>
        <div class="settings-frequency">
          <span>{t('通知频率', 'Frequency')}</span>
          <Radio
            name="frequency"
            label={t('通知频率', 'Frequency')}
            disabled={!enabled}
            bind:value={frequency}
            options={[
              { label: t('即时通知', 'Instant'), value: 'now' },
              { label: t('每周汇总', 'Weekly'), value: 'week' },
            ]}
          />
        </div>
        <div class="settings-toggle">
          {t('接收版本更新', 'Release updates')}
          <Switch label={t('接收版本更新', 'Release updates')} bind:value={enabled} />
        </div>
        <div class="settings-actions">
          <Button variant="default" type="reset" onClick={restore}>
            {t('还原', 'Restore')}
          </Button>
          <Button
            type="submit"
            loading={status === 'loading'}
            icon={status === 'saved' ? CheckIcon : undefined}
          >
            {status === 'loading'
              ? t('保存中', 'Saving')
              : status === 'saved'
                ? t('已保存', 'Saved')
                : t('保存更改', 'Save changes')}
          </Button>
        </div>
      </Form>
    </div>
  )
}

export function Theme() {
  let message = ''
  function download() {
    const link = document.createElement('a')
    link.download = 'bingox-theme.json'
    link.href = URL.createObjectURL(new Blob([themeJSON()], { type: 'application/json' }))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  async function restore(el: HTMLInputElement) {
    const file = el.files?.[0]
    if (!file) return
    let ok = false
    try {
      ok = file.size < 16384 && applyTheme(await file.text())
    } catch {}
    message = ok
      ? t('主题已导入', 'Theme imported')
      : t(
          '配置无效，请使用本站导出的 JSON',
          'Invalid settings. Choose an exported theme JSON file.',
        )
    el.value = ''
  }
  function contrastRatio() {
    const v = themeTokens(dark.value)
    return ratio(v['--bx-primary'], v['--bx-on-primary'])
  }
  function reset() {
    color.value = palette[0].primary
    radius.value = defaultRadius
    dark.value = false
    contrast.value = quiet.value = false
    shadow.value = true
    message = ''
    density.value = 'normal'
  }
  return (
    <article class="document">
      <h1>{t('主题定制', 'Theme editor')}</h1>
      <p class="intro">
        {t(
          '调整会实时应用到本站，并保存在当前浏览器。复制 CSS 即可在项目中使用。',
          'Changes apply across the site and persist in this browser. Copy the CSS into your project.',
        )}
      </p>
      <ColorScale />
      <div class="theme-panel">
        <section>
          <div>
            <strong>{t('主题色', 'Primary')}</strong>
            <code>{(dark.value ? current().night : current().primary).toUpperCase()}</code>
          </div>
          <div class="palette" role="group" aria-label={t('配色方案', 'Presets')}>
            {palette.map((c) => (
              <button
                aria-pressed={color.value === c.primary}
                onClick={() => (color.value = c.primary)}
              >
                <span style={{ background: dark.value ? c.night : c.primary }} />
                {t(c.zh, c.en)}
                {color.value === c.primary && <CheckIcon size={14} />}
              </button>
            ))}
          </div>
          <div class="brand-color">
            {t('自定义品牌色', 'Brand color')}
            <input
              aria-label={t('自定义品牌色', 'Brand color')}
              type="color"
              value={color.value}
              onInput={(e) => (color.value = e.currentTarget.value)}
            />
          </div>
          <label for="rounding">
            {t('组件圆角', 'Radius')}
            <code>{radius.value}px</code>
          </label>
          <input
            type="range"
            id="rounding"
            aria-valuetext={radius.value + 'px'}
            style={{ backgroundSize: (radius.value / 18) * 100 + '% 4px, 100% 4px' }}
            min="0"
            max="18"
            step="1"
            value={radius.value}
            onInput={(e) => (radius.value = Number(e.currentTarget.value))}
          />
          <div>
            {t('紧凑模式', 'Compact')}
            <Switch
              label={t('紧凑模式', 'Compact')}
              value={density.value === 'compact'}
              onUpdateValue={(v) => (density.value = v ? 'compact' : 'normal')}
            />
          </div>
          <div>
            {t('深色模式', 'Dark mode')}
            <Switch
              label={t('深色模式', 'Dark mode')}
              value={dark.value}
              onUpdateValue={(v) => (dark.value = v)}
            />
          </div>
          <div>
            {t('增强对比', 'More contrast')}
            <Switch
              label={t('增强对比', 'More contrast')}
              value={contrast.value}
              onUpdateValue={(v) => (contrast.value = v)}
            />
          </div>
          <div>
            {t('减少动效', 'Reduce motion')}
            <Switch
              label={t('减少动效', 'Reduce motion')}
              value={quiet.value}
              onUpdateValue={(v) => (quiet.value = v)}
            />
          </div>
          <div>
            {t('浮层阴影', 'Shadows')}
            <Switch
              label={t('浮层阴影', 'Shadows')}
              value={shadow.value}
              onUpdateValue={(v) => (shadow.value = v)}
            />
          </div>
          <Button icon={ResetIcon} variant="default" onClick={reset}>
            {t('恢复默认', 'Reset theme')}
          </Button>
        </section>
        <div class="theme-live">
          <ThemeForm />
        </div>
      </div>
      <h2>{t('品牌色阶', 'Accent scale')}</h2>
      <p>
        {t('主按钮的文字与背景对比度为 ', 'Primary button text contrast is ')}
        {contrastRatio()}
        {Number(contrastRatio()) < 4.5
          ? t(
              '，建议调整品牌色或开启增强对比。',
              '. Try adjusting the brand color or enabling more contrast.',
            )
          : t('，达到 4.5 的参考值。', ', at least 4.5.')}
      </p>
      <div class="accent-scale">
        {ramp(themeTokens(dark.value)['--bx-primary'], dark.value).map((hex, i) => (
          <button
            title={hex}
            aria-label={t('复制 ', 'Copy ') + hex}
            onClick={async () => {
              if (await copy(hex)) message = t('已复制 ', 'Copied ') + hex
            }}
          >
            <i style={{ background: hex }} />
            {i + 1}
          </button>
        ))}
      </div>
      <Space>
        <Button icon={DownloadIcon} variant="default" onClick={download}>
          {t('导出 JSON', 'Export JSON')}
        </Button>
        <label class="import-theme">
          {t('导入 JSON', 'Import JSON')}
          <input type="file" accept=".json" onChange={(e) => restore(e.currentTarget)} />
        </label>
        <output role="status">{message}</output>
      </Space>
      <h2>{t('主题变量', 'Theme tokens')}</h2>
      <p>
        {t(
          '将下方 CSS 放在组件样式之后。深色主题需要在容器上设置 data-bx-theme="dark"。',
          'Include this CSS after the library styles. Set data-bx-theme="dark" on the container for dark mode.',
        )}
      </p>
      <Code lang="CSS" text={cssTheme()} />
    </article>
  )
}
