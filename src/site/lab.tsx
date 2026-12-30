import { ConfigProvider, Button, Select, Switch } from '../ui'
import { CodeIcon, DownIcon, ResetIcon, UpIcon } from '@bingox/ui/icons'
import { loaded, Example, samplesFor } from './gallery'
import { Code } from './code'
import { snippet } from './snippet'
import { iconComponentName, iconImportLine } from './icon-import'
import { locale, t, dark, themeTokens, type Entry } from './state'

export function Playground(p: { entry: Entry }) {
  let open = false
  return (
    <div class="lab">
      <button class="lab-open" aria-expanded={open} onClick={() => (open = !open)}>
        <CodeIcon size={17} />
        <strong>{t('交互调试', 'Playground')}</strong>
        <span>{t('调整属性并生成代码', 'Adjust props and copy TSX')}</span>
        {open ? <UpIcon size={15} /> : <DownIcon size={15} />}
      </button>
      {open && <Editor entry={p.entry} />}
    </div>
  )
}
function Editor(p: { entry: Entry }) {
  const name = p.entry.name
  const { knobs, Live, sources } = loaded(name)!
  const initial = t('默认', 'Default')
  const samples = samplesFor(p.entry)
  let chosen = name
  let values: Record<string, string | boolean | number> = {}
  let compact = false
  let rtl = false
  let night = dark.value
  let show = false
  let revision = 0
  function reset() {
    compact = rtl = false
    night = dark.value
    values = {}
    chosen = name
    revision++
  }
  function code() {
    const tag = '<' + name
    const settings = chosen === name ? values : {}
    const glyph =
      typeof settings.icon === 'string' &&
      p.entry.params.some((x) => x.name === 'icon' && x.type === 'IconSource')
        ? settings.icon
        : undefined
    const props = Object.entries(settings)
      .map(([k, v]) => {
        if (k === 'icon' && glyph) return ' icon={' + iconComponentName(glyph) + '}'
        return ' ' + k + '=' + (typeof v === 'string' ? JSON.stringify(v) : '{' + v + '}')
      })
      .join('')
    let source = snippet(sources[chosen], locale.value).replace(
      new RegExp(tag + '(?=\\s|/|>)'),
      tag + props,
    )
    if (!source.split('\n')[0].includes('ConfigProvider'))
      source = source.replace('import { ', 'import { ConfigProvider, ')
    const style = "import '@bingox/ui/style.css'"
    if (glyph && !source.split(style)[0].includes(iconComponentName(glyph)))
      source = source.replace(style, iconImportLine(glyph) + '\n' + style)
    const config =
      'theme="' +
      (night ? 'dark' : 'light') +
      '" direction="' +
      (rtl ? 'rtl' : 'ltr') +
      '" compact={' +
      compact +
      '}'
    return (
      source.replace('export function ', 'function ') +
      '\n\nexport function Preview() {\n  return (\n    <ConfigProvider ' +
      config +
      '>\n      <' +
      chosen +
      'Example />\n    </ConfigProvider>\n  )\n}'
    )
  }
  function preview(_revision: number, selected: string) {
    return selected === name ? <Live values={values} /> : <Example name={selected} />
  }
  return (
    <section class="lab-body">
      <div class="lab-grid">
        <div class="lab-view" data-bx-theme={night ? 'dark' : 'light'} style={themeTokens(night)}>
          <ConfigProvider
            theme={night ? 'dark' : 'light'}
            compact={compact}
            direction={rtl ? 'rtl' : 'ltr'}
          >
            {preview(revision, chosen)}
          </ConfigProvider>
        </div>
        <div class="lab-props">
          {chosen === name &&
            Object.entries(knobs).map(([key, options]) => (
              <div>
                <code>{key}</code>
                <Select
                  label={key}
                  size="sm"
                  options={[initial, ...options].map((value) => ({ value, label: value }))}
                  value={String(values[key] ?? initial)}
                  onUpdateValue={(v) => {
                    const next = { ...values }
                    if (v === initial) delete next[key]
                    else
                      next[key] =
                        v === 'true'
                          ? true
                          : v === 'false'
                            ? false
                            : p.entry.params.some((x) => x.name === key && x.type === 'number')
                              ? Number(v)
                              : v
                    values = next
                  }}
                />
              </div>
            ))}
          <div>
            {t('示例', 'Example')}
            <Select
              size="sm"
              label={t('选择调试示例', 'Choose an example')}
              options={samples.map((s) => ({ value: s.name, label: t(s.zh, s.en) }))}
              value={chosen}
              onUpdateValue={(v) => (chosen = v)}
            />
          </div>
          <div>
            {t('紧凑模式', 'Compact')}
            <Switch label="Compact" bind:value={compact} />
          </div>
          <div>
            {t('深色模式', 'Dark')}
            <Switch label="Dark" bind:value={night} />
          </div>
          <div>
            {t('从右到左', 'Right to left')}
            <Switch label="RTL" bind:value={rtl} />
          </div>
        </div>
      </div>
      <div class="lab-foot">
        <Button size="sm" variant="text" icon={ResetIcon} onClick={reset}>
          {t('重置', 'Reset')}
        </Button>
        <Button size="sm" variant="soft" onClick={() => (show = !show)}>
          {show ? t('收起代码', 'Hide code') : t('生成代码', 'Show code')}
        </Button>
      </div>
      {show && <Code text={code()} />}
    </section>
  )
}
