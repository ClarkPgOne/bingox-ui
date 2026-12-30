import {
  BoxIcon,
  CompassIcon,
  EditIcon,
  LayersIcon,
  MessageIcon,
  TableIcon,
} from '@bingox/ui/icons'
import { effect, signal } from 'bingox'
import { blockGroups } from './block-data'
import { directoryIndex, docHead, type Language } from './seo'
import { href, readLocation } from './navigation'
import { useHead } from '../../vendor/head/index.js'
import meta from '../../generated/catalog.json'
import type { IconComponent } from '../ui'

export const { components, version } = meta
export type Entry = (typeof components)[number]
export const byId = new Map(components.map((entry) => [entry.name.toLowerCase(), entry]))
export const groups: [string, string, string, IconComponent][] = [
  ['basic', '基础', 'Basic', BoxIcon],
  ['layout', '布局', 'Layout', LayersIcon],
  ['form', '表单', 'Form', EditIcon],
  ['data', '数据展示', 'Data display', TableIcon],
  ['feedback', '反馈', 'Feedback', MessageIcon],
  ['navigation', '导航', 'Navigation', CompassIcon],
]
export const links = [
  ['guide', '指南', 'Guide'],
  ['', '组件', 'Components'],
  ['blocks', '区块', 'Blocks'],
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
const initial = readLocation(saved('lang') === 'en' ? 'en' : 'zh')
export const locale = signal<Language>(initial.lang)
export const t = (zh: string, en: string) => (locale.value === 'zh' ? zh : en)
export const label = (entry: Entry) => t(entry.name + ' ' + entry.zh, entry.name)
export const pageUrl = (slug: string) => href(slug, locale.value)
export const url = (entry: Entry, example?: string) =>
  pageUrl('components/' + entry.name.toLowerCase()) +
  (example ? '?example=' + encodeURIComponent(example) : '')
export const route = signal<string>(initial.slug)
export const drawer = signal(false)
export const search = signal(false)
export const pageEntry = () => byId.get(route.value.replace(/^components\//, ''))
export const active = () =>
  route.value.startsWith('blocks/')
    ? 'blocks'
    : links.some((link) => link[0] === route.value)
      ? route.value
      : ''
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
const valid = (hex: unknown): hex is string =>
  typeof hex === 'string' && /^#[0-9a-f]{6}$/i.test(hex)
const customChoice = valid(previous) && saved('customColor') === previous
export const color = signal(
  customChoice
    ? previous
    : (palette.find((c) => c.primary === (aliases[previous ?? ''] ?? previous))?.primary ??
        palette[0].primary),
)
export const contrast = signal(saved('contrast') === 'true')
export const quiet = signal(saved('quiet') === 'true')
export const shadow = signal(saved('shadow') !== 'false')
function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}
function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((c) => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function ratio(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((a, b) => a - b)
  return ((y + 0.05) / (x + 0.05)).toFixed(2)
}
function mix(hex: string, other: string, weight: number) {
  const channels = rgb(other)
  return (
    '#' +
    rgb(hex)
      .map((c, i) =>
        Math.round(c * (1 - weight) + channels[i] * weight)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
export function ramp(hex: string, night: boolean) {
  const base = night ? '#14171e' : '#ffffff',
    ink = night ? '#ffffff' : '#091122'
  return [0.025, 0.06, 0.12, 0.18, 0.26, 0.34, 0.5, 0.7, 1, 1.14, 1.31, 1.62].map((n) =>
    n <= 1 ? mix(base, hex, n) : mix(hex, ink, n - 1),
  )
}
function custom(hex: string) {
  const light = ramp(hex, false)
  const night = ramp(luminance(hex) < 0.28 ? mix(hex, '#ffffff', 0.52) : hex, true)
  return preset(
    '自定义',
    'Custom',
    [light[8], light[9], light[10], light[1], light[4], light[7]],
    [night[8], night[9], night[7], night[2], night[5], night[7]],
  )
}
export const current = () => palette.find((p) => p.primary === color.value) ?? custom(color.value)
export const defaultRadius = 6
const storedRadius = Number(saved('radius') ?? defaultRadius)
export const radius = signal(
  Number.isFinite(storedRadius) && !(!customChoice && previous === '#6845ed' && storedRadius === 8)
    ? Math.max(0, Math.min(18, storedRadius))
    : defaultRadius,
)
export const density = signal(saved('density') === 'compact' ? 'compact' : 'normal')

export function themeTokens(isDark: boolean) {
  const [primary, hover, active, soft, outline, focus] = isDark ? current().dark : current().light
  const theme = current()
  const scale = ramp(primary, isDark)
  const foreground = luminance(primary) > 0.179 ? '#000000' : '#ffffff'
  return {
    ...Object.fromEntries(scale.map((v, i) => ['--bx-accent-' + (i + 1), v])),
    '--bx-shadow': !shadow.value
      ? 'none'
      : isDark
        ? '0 6px 24px #0005'
        : '0 2px 5px #1018250b, 0 9px 24px #10182510',
    '--bx-motion': quiet.value ? '0s' : '160ms',
    '--bx-primary': primary,
    '--bx-primary-hover': hover,
    '--bx-primary-active': active,
    '--bx-primary-soft': soft,
    '--bx-primary-outline': outline,
    '--bx-focus': focus,
    '--bx-on-primary':
      !contrast.value && palette.includes(theme) ? (isDark ? '#101824' : '#ffffff') : foreground,
    '--bx-bg': isDark ? '#14171e' : '#ffffff',
    '--bx-surface': isDark ? '#1c2029' : '#ffffff',
    '--bx-text': isDark ? '#f3f6fb' : '#191e26',
    '--bx-low': isDark ? '#21262e' : '#f4f5f7',
    '--bx-muted': contrast.value
      ? isDark
        ? '#e0e5ed'
        : '#343942'
      : isDark
        ? '#afb9ca'
        : '#5c6573',
    '--bx-line': contrast.value ? (isDark ? '#677285' : '#a2acba') : isDark ? '#323741' : '#e4e7eb',
    '--bx-stroke': contrast.value
      ? isDark
        ? '#98a5bb'
        : '#717c8d'
      : isDark
        ? '#505764'
        : '#cdd3dc',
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
    root.dataset.bxMotion = quiet.value ? 'reduced' : 'normal'
    root.dataset.bxTheme = dark.value ? 'dark' : 'light'
    for (const [key, value] of Object.entries(themeTokens(dark.value)))
      root.style.setProperty(key, value)
    for (const [key, value] of Object.entries({
      lang: locale.value,
      dark: dark.value,
      color: color.value,
      customColor: palette.some((c) => c.primary === color.value) ? '' : color.value,
      contrast: contrast.value,
      quiet: quiet.value,
      shadow: shadow.value,
      paletteVersion: '2',
      radius: radius.value,
      density: density.value,
    }))
      save(key, String(value))
  })
  const docs = {
    zh: directoryIndex(components, blockGroups, 'zh'),
    en: directoryIndex(components, blockGroups, 'en'),
  }
  useHead(() => docHead(route.value, locale.value, docs[locale.value].get(route.value)))
}

export function themeJSON() {
  return JSON.stringify(
    {
      primary: color.value,
      dark: dark.value,
      compact: density.value === 'compact',
      radius: radius.value,
      contrast: contrast.value,
      quiet: quiet.value,
      shadow: shadow.value,
    },
    null,
    2,
  )
}
export function applyTheme(source: string) {
  try {
    const v = JSON.parse(source)
    if (
      !valid(v?.primary) ||
      !Number.isFinite(v.radius) ||
      v.radius < 0 ||
      v.radius > 18 ||
      ['dark', 'compact', 'contrast', 'quiet', 'shadow'].some((key) => typeof v[key] !== 'boolean')
    )
      return false
    color.value = v.primary
    dark.value = v.dark
    density.value = v.compact ? 'compact' : 'normal'
    radius.value = v.radius
    contrast.value = v.contrast
    quiet.value = v.quiet
    shadow.value = v.shadow
    return true
  } catch {
    return false
  }
}
