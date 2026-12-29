import { type Child } from 'bingox'
import { createContext, inject, provide } from 'bingox/components'

export interface UIConfig {
  locale?: 'zh-CN' | 'en'
  theme?: 'light' | 'dark'
  compact?: boolean
  direction?: 'ltr' | 'rtl'
  radius?: number
  primary?: string
}
const config = createContext<UIConfig>({})
export function useConfig() {
  return inject(config)
}
export function useText() {
  const config = useConfig()
  return (zh: string, en: string) =>
    (config.locale ?? document.documentElement.lang).startsWith('zh') ? zh : en
}
// Use the fill luminance rather than the surrounding theme for text on custom brand colors.
function accentTone(primary?: string) {
  const hex = primary?.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1]
  if (!hex) return undefined
  const full = hex.length === 3 ? Array.from(hex, (c) => c + c).join('') : hex
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? 'light' : 'dark'
}
export function ConfigProvider(p: UIConfig & { children?: Child }) {
  const parent = useConfig()
  const scope = {
    get locale() {
      return p.locale ?? parent.locale
    },
    get theme() {
      return p.theme ?? parent.theme
    },
    get direction() {
      return p.direction ?? parent.direction
    },
    get compact() {
      return p.compact ?? parent.compact
    },
    get radius() {
      return p.radius ?? parent.radius
    },
    get primary() {
      return p.primary ?? parent.primary
    },
  }
  provide(config, scope)
  return (
    <div
      class="bx-config"
      lang={scope.locale}
      dir={scope.direction}
      data-bx-theme={scope.theme}
      data-accent={accentTone(scope.primary)}
      style={{
        '--bx-control': scope.compact == null ? '' : scope.compact ? '32px' : '38px',
        '--bx-radius': scope.radius == null ? '' : Math.max(0, scope.radius) + 'px',
        '--bx-primary': scope.primary ?? '',
        '--bx-primary-hover': scope.primary
          ? 'color-mix(in srgb,var(--bx-primary) 88%,var(--bx-shade,black))'
          : '',
        '--bx-primary-active': scope.primary
          ? 'color-mix(in srgb,var(--bx-primary) 76%,var(--bx-shade,black))'
          : '',
        '--bx-primary-soft': scope.primary
          ? 'color-mix(in srgb,var(--bx-primary) 10%,var(--bx-bg))'
          : '',
        '--bx-primary-outline': scope.primary
          ? 'color-mix(in srgb,var(--bx-primary) 32%,var(--bx-bg))'
          : '',
        '--bx-focus': scope.primary ? 'var(--bx-primary-ink,var(--bx-primary))' : '',
      }}
    >
      {p.children}
    </div>
  )
}
