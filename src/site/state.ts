import { effect, signal } from 'bingox'
import meta from '../../generated/catalog.json'
import type { IconName } from '../ui'

export const { components, version } = meta
export type Entry = (typeof components)[number]
export const byId = new Map(components.map((entry) => [entry.name.toLowerCase(), entry]))
export const groups: [string, string, string, IconName][] = [
  ['basic', '基础', 'Basic', 'box'],
  ['layout', '布局', 'Layout', 'layers'],
  ['form', '表单', 'Form', 'edit'],
  ['data', '数据展示', 'Data display', 'table'],
  ['feedback', '反馈', 'Feedback', 'message'],
  ['navigation', '导航', 'Navigation', 'compass'],
]
export const links = [
  ['guide', '指南', 'Guide'],
  ['', '组件', 'Components'],
  ['design', '设计规范', 'Design'],
  ['theme', '主题定制', 'Themes'],
]

export function saved(name: string) {
  try {
    return localStorage.getItem('bxui:' + name)
  } catch {
    return null
  }
}
export function save(name: string, value: string) {
  try {
    localStorage.setItem('bxui:' + name, value)
  } catch {
    /* session only */
  }
}
export const locale = signal(saved('lang') === 'en' ? ('en' as const) : ('zh' as const))
export const t = (zh: string, en: string) => (locale.value === 'zh' ? zh : en)
export const label = (entry: Entry) => t(entry.name + ' ' + entry.zh, entry.name)
export const url = (entry: Entry, example?: string) => '#/components/' + entry.name.toLowerCase()+(example?'?example='+encodeURIComponent(example):'')
export const getRoute = () => location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase()
export const route = signal(getRoute())
export const drawer = signal(false)
export const search = signal(false)
export const pageEntry = () => byId.get(route.value.replace(/^components\//, ''))
export const active = () => (links.some((link) => link[0] === route.value) ? route.value : '')
export const dark = signal(saved('dark') === 'true')
// Fill, hover, pressed, selected background, selected outline and keyboard focus.
type Ramp = [string, string, string, string, string, string]
function preset(zh: string, en: string, light: Ramp, dark: Ramp) {
  return { zh, en, light, dark, primary: light[0], night: dark[0] }
}
export const palette = [
  preset(
    '钴蓝',
    'Cobalt',
    ['#1d5ecb', '#194faf', '#15418f', '#ebf2ff', '#b8d2ff', '#5086db'],
    ['#8bb8ff', '#a6c9ff', '#72a6f7', '#1a3050', '#34567d', '#598ddb'],
  ),
  preset(
    '朱砂',
    'Vermilion',
    ['#d63a0e', '#b3320d', '#942908', '#fff0ea', '#ffc6af', '#e3623d'],
    ['#ff855f', '#ffa181', '#f1714b', '#40251d', '#754231', '#de6e4e'],
  ),
  preset(
    '松绿',
    'Pine',
    ['#087d66', '#076752', '#045542', '#e6f6f1', '#a7dece', '#29977d'],
    ['#6dd5b6', '#86e4c8', '#54c5a6', '#12372f', '#255c50', '#44a98e'],
  ),
  preset(
    '绛红',
    'Claret',
    ['#9d2845', '#851f39', '#6f1930', '#ffeff2', '#f5c4d2', '#be5470'],
    ['#fa90a4', '#ffabbb', '#ef738c', '#40222d', '#733f51', '#cd6c86'],
  ),
  preset(
    '赭石',
    'Ochre',
    ['#a04e0c', '#853d06', '#703305', '#fff2df', '#f1cea4', '#bc7130'],
    ['#ffb259', '#ffc684', '#efa349', '#392b19', '#6b5130', '#cd8c44'],
  ),
  preset(
    '石墨',
    'Graphite',
    ['#282828', '#404040', '#111111', '#f0f1f3', '#cdd0d5', '#737882'],
    ['#e6e6e6', '#ffffff', '#cbd0d6', '#2e323a', '#515863', '#9398a2'],
  ),
]
const previous = saved('color')
// Old versions wrote vermilion on every visit, even without a theme choice.
const aliases: Record<string, string> = {
  '#c6386c': '#9d2845',
  '#b45309': '#a04e0c',
  '#343647': '#282828',
  '#3064e8': palette[0].primary,
  ...(!saved('paletteVersion') ? { '#d63a0e': palette[0].primary } : {}),
}
export const color = signal(
  palette.find((p) => p.primary === (aliases[previous ?? ''] ?? previous))?.primary ??
    palette[0].primary,
)
export const current = () => palette.find((p) => p.primary === color.value) ?? palette[0]
export const defaultRadius = 6
const storedRadius = Number(saved('radius') ?? defaultRadius)
export const radius = signal(
  Number.isFinite(storedRadius) && !(previous === '#6845ed' && storedRadius === 8)
    ? Math.max(0, Math.min(18, storedRadius))
    : defaultRadius,
)
export const density = signal(saved('density') === 'compact' ? 'compact' : 'normal')

export function themeTokens(isDark: boolean) {
  const [primary, hover, active, soft, outline, focus] = isDark ? current().dark : current().light
  return {
    '--bx-primary': primary,
    '--bx-primary-hover': hover,
    '--bx-primary-active': active,
    '--bx-primary-soft': soft,
    '--bx-primary-outline': outline,
    '--bx-focus': focus,
    '--bx-on-primary': isDark ? '#101824' : '#ffffff',
    '--bx-bg': isDark ? '#14171e' : '#ffffff',
    '--bx-surface': isDark ? '#1c2029' : '#ffffff',
    '--bx-text': isDark ? '#f3f6fb' : '#191e26',
    '--bx-low': isDark ? '#21262e' : '#f4f5f7',
    '--bx-muted': isDark ? '#afb9ca' : '#5c6573',
    '--bx-line': isDark ? '#323741' : '#e4e7eb',
    '--bx-stroke': isDark ? '#505764' : '#cdd3dc',
    '--bx-radius': radius.value + 'px',
    '--bx-control': (density.value === 'compact' ? 32 : 38) + 'px',
  }
}
export const cssTheme = () =>
  [
    dark.value ? '[data-bx-theme="dark"] {' : ':root {',
    ...Object.entries(themeTokens(dark.value)).map(
      ([key, value]) => '  ' + key + ': ' + value + ';',
    ),
    '}',
  ].join('\n')

export function syncPage() {
  const root = document.documentElement
  effect(() => {
    root.dataset.bxTheme = dark.value ? 'dark' : 'light'
    for (const [key, value] of Object.entries(themeTokens(dark.value)))
      root.style.setProperty(key, value)
    for (const [key, value] of Object.entries({
      lang: locale.value,
      dark: dark.value,
      color: color.value,
      paletteVersion: '2',
      radius: radius.value,
      density: density.value,
    }))
      save(key, String(value))
  })
  effect(() => {
    const item = pageEntry()
    const link = links.find(([slug]) => slug === route.value)
    document.title =
      (item ? label(item) : link && link[0] ? t(link[1], link[2]) : t('组件总览', 'Overview')) +
      ' · BingoX UI'
  })
}
