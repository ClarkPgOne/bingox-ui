import type { Child } from 'bingox'
import { Icon, type IconName } from './icon'

export interface Content {
  children?: Child
}
export interface ButtonProps extends Content {
  variant?:
    'primary' | 'default' | 'text' | 'danger' | 'soft' | 'outline' | 'dashed' | 'ghost' | 'link'
  shape?: 'default' | 'round' | 'circle'
  block?: boolean
  iconPosition?: 'start' | 'end'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  icon?: IconName
  disabled?: boolean
  loading?: boolean
  label?: string
  onClick?: (event: MouseEvent) => void
}
export function Button(p: ButtonProps) {
  return (
    <button
      class={'bx-btn bx-btn-' + (p.variant ?? 'primary') + ' bx-' + (p.size ?? 'md')}
      data-shape={p.shape}
      data-block={p.block ? '' : undefined}
      data-trailing={p.iconPosition === 'end' ? '' : undefined}
      type={p.type ?? 'button'}
      disabled={p.disabled || p.loading}
      aria-busy={!!p.loading}
      aria-label={p.label}
      onClick={(event) => {
        // Pointer activation in WebKit may leave no return focus for showModal().
        if (event.currentTarget !== document.activeElement)
          event.currentTarget.focus({ preventScroll: true })
        p.onClick?.(event)
      }}
    >
      {p.loading ? <span class="bx-spinner" /> : p.icon && <Icon name={p.icon} size={16} />}
      {p.children}
    </button>
  )
}

export function Typography(
  p: Content & {
    variant?: 'heading' | 'text' | 'muted' | 'code'
    lines?: number
    strong?: boolean
    tone?: 'primary' | 'danger' | 'success' | 'warning'
  },
) {
  return (
    <span
      class={'bx-type bx-type-' + (p.variant ?? 'text')}
      data-clamp={p.lines && p.lines > 0 ? '' : undefined}
      style={{
        '--bx-lines': String(Math.max(1, Math.floor(p.lines ?? 1))),
        color: p.tone ? 'var(--bx-' + p.tone + ')' : '',
        fontWeight: p.strong ? '650' : '',
      }}
      role={p.variant === 'heading' ? 'heading' : undefined}
      aria-level={p.variant === 'heading' ? 2 : undefined}
    >
      {p.children}
    </span>
  )
}

export function Divider(
  p: Content & { vertical?: boolean; dashed?: boolean; align?: 'start' | 'center' | 'end' },
) {
  return (
    <span
      data-dashed={p.dashed ? '' : undefined}
      data-align={p.align}
      role="separator"
      aria-orientation={p.vertical ? 'vertical' : 'horizontal'}
      class={p.vertical ? 'bx-divider bx-vertical' : 'bx-divider'}
    >
      {p.children}
    </span>
  )
}

export function Grid(
  p: Content & { columns?: number; gap?: number; minWidth?: number; rowGap?: number },
) {
  return (
    <div
      class="bx-grid"
      style={{
        gridTemplateColumns: p.minWidth
          ? 'repeat(auto-fit,minmax(min(100%,' + Math.max(1, p.minWidth) + 'px),1fr))'
          : 'repeat(' + Math.max(1, Math.floor(p.columns ?? 3)) + ',minmax(0,1fr))',
        columnGap: (p.gap ?? 12) + 'px',
        rowGap: (p.rowGap ?? p.gap ?? 12) + 'px',
      }}
    >
      {p.children}
    </div>
  )
}

export function Flex(
  p: Content & {
    gap?: number
    align?: 'start' | 'center' | 'end' | 'stretch'
    justify?: 'start' | 'end' | 'center' | 'space-between'
    wrap?: boolean
    vertical?: boolean
  },
) {
  return (
    <div
      class="bx-flex"
      style={{
        flexDirection: p.vertical ? 'column' : 'row',
        alignItems: p.align ?? 'center',
        justifyContent: p.justify ?? 'start',
        gap: (p.gap ?? 12) + 'px',
        flexWrap: p.wrap ? 'wrap' : 'nowrap',
      }}
    >
      {p.children}
    </div>
  )
}

export function Space(
  p: Content & { gap?: number; vertical?: boolean; align?: 'start' | 'end' | 'center' | 'stretch' },
) {
  return (
    <div
      class="bx-space"
      style={{
        alignItems: p.align ?? 'center',
        gap: (p.gap ?? 8) + 'px',
        flexDirection: p.vertical ? 'column' : 'row',
      }}
    >
      {p.children}
    </div>
  )
}

export function Layout(p: Content & { header?: Child; sidebar?: Child; footer?: Child }) {
  return (
    <div class="bx-layout">
      {p.header != null && <header>{p.header}</header>}
      <div class="bx-layout-body">
        {p.sidebar != null && <aside>{p.sidebar}</aside>}
        <div>{p.children}</div>
      </div>
      {p.footer != null && <footer>{p.footer}</footer>}
    </div>
  )
}
