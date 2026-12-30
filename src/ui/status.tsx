import { useText } from './config'
import { effect, nextTick, type Child } from 'bingox'
import { attachMenu } from './popup'
import type { IconSource } from './icon'
import InfoIcon from '@bingox/ui/icons/info'
import SuccessIcon from '@bingox/ui/icons/success'
import WarningIcon from '@bingox/ui/icons/warning'
import CloseIcon from '@bingox/ui/icons/close'
import EmptyIcon from '@bingox/ui/icons/empty'
import { IconSlot } from './icon-slot'
import { Button } from './basic'
import type { Tone } from './data'

type Trigger = {
  label: string
  placement?: 'top' | 'bottom'
  disabled?: boolean
  align?: 'start' | 'center' | 'end'
  offset?: number
  width?: number
  icon?: IconSource
}
let balloonSeq = 0
function Balloon(
  p: Trigger & {
    tooltip?: boolean
    content: () => Child
    title?: string
    confirm?: () => void
    confirmLabel?: string
    cancelLabel?: string
    onCancel?: () => void
    danger?: boolean
  },
) {
  const local = useText()
  let open = false
  effect(() => {
    if (p.disabled) open = false
  })
  const id = 'bx-balloon-' + ++balloonSeq
  const refs = {} as { trigger: HTMLButtonElement }
  function close() {
    open = false
    refs.trigger.focus({ preventScroll: true })
  }
  function show() {
    if (p.disabled) return
    open = true
    if (!p.tooltip)
      nextTick().then(() => document.getElementById(id)?.focus({ preventScroll: true }))
  }
  return (
    <span
      class="bx-balloon"
      onKeyDown={(e: KeyboardEvent) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          close()
        }
      }}
      onPointerEnter={() => {
        if (p.tooltip) show()
      }}
      onPointerLeave={() => {
        if (p.tooltip) open = false
      }}
    >
      <button
        ref={(el) => {
          refs.trigger = el
        }}
        type="button"
        class="bx-btn bx-btn-default"
        disabled={p.disabled}
        aria-expanded={!p.tooltip ? open : undefined}
        aria-controls={open && !p.tooltip ? id : undefined}
        aria-describedby={open && p.tooltip ? id : undefined}
        onFocus={() => {
          if (p.tooltip) show()
        }}
        onBlur={() => {
          if (p.tooltip) open = false
        }}
        onClick={() => {
          if (!p.tooltip && open) close()
          else show()
        }}
      >
        {p.icon && <IconSlot source={p.icon} size={16} />}
        {p.label}
      </button>
      {open && (
        <span
          id={id}
          class={p.tooltip ? 'bx-float bx-tooltip' : 'bx-float bx-popover'}
          popover="manual"
          role={p.tooltip ? 'tooltip' : 'dialog'}
          tabindex={p.tooltip ? undefined : -1}
          aria-label={p.tooltip ? undefined : (p.title ?? p.label)}
          ref={(el) =>
            attachMenu(
              el,
              refs.trigger,
              () => (open = false),
              Math.max(96, p.width ?? (p.tooltip ? 192 : 264)),
              288,
              p.placement !== 'bottom',
              p.align,
              p.offset,
            )
          }
        >
          {p.title && <strong>{p.title}</strong>}
          {p.content()}
          {p.confirm ? (
            <span class="bx-confirm">
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  close()
                  p.onCancel?.()
                }}
              >
                {p.cancelLabel ?? local('取消', 'Cancel')}
              </Button>
              <Button
                variant={p.danger ? 'danger' : 'primary'}
                size="sm"
                onClick={() => {
                  close()
                  p.confirm?.()
                }}
              >
                {p.confirmLabel ?? local('确定', 'Confirm')}
              </Button>
            </span>
          ) : (
            !p.tooltip && (
              <button
                type="button"
                class="bx-dismiss"
                aria-label={local('关闭', 'Close')}
                onClick={close}
              >
                <CloseIcon size={15} />
              </button>
            )
          )}
        </span>
      )}
    </span>
  )
}
export function Tooltip(p: Trigger & { text: string }) {
  return (
    <Balloon
      label={p.label}
      content={() => p.text}
      placement={p.placement}
      align={p.align}
      offset={p.offset}
      width={p.width}
      icon={p.icon}
      tooltip
      disabled={p.disabled}
    />
  )
}
export function Popover(p: Trigger & { title?: string; children?: Child }) {
  return (
    <Balloon
      label={p.label}
      title={p.title}
      content={() => p.children}
      placement={p.placement}
      align={p.align}
      offset={p.offset}
      width={p.width}
      icon={p.icon}
      disabled={p.disabled}
    />
  )
}
export function Popconfirm(
  p: Trigger & {
    message: string
    onConfirm: () => void
    danger?: boolean
    confirmLabel?: string
    cancelLabel?: string
    onCancel?: () => void
  },
) {
  return (
    <Balloon
      label={p.label}
      placement={p.placement}
      align={p.align}
      offset={p.offset}
      width={p.width}
      icon={p.icon}
      disabled={p.disabled}
      content={() => p.message}
      confirm={p.onConfirm}
      danger={p.danger}
      confirmLabel={p.confirmLabel}
      cancelLabel={p.cancelLabel}
      onCancel={p.onCancel}
    />
  )
}
const toneIcon = (tone: Tone) =>
  tone === 'success' ? SuccessIcon : tone === 'warning' || tone === 'danger' ? WarningIcon : InfoIcon
export function Alert(p: {
  title: string
  tone?: Tone
  children?: Child
  onClose?: () => void
  variant?: 'soft' | 'outline' | 'plain'
  banner?: boolean
  icon?: IconSource
}) {
  const local = useText()
  return (
    <div
      role={p.tone === 'danger' ? 'alert' : 'status'}
      class={'bx-alert bx-tone-' + (p.tone ?? 'info')}
      data-variant={p.variant}
      data-banner={p.banner ? '' : undefined}
    >
      <IconSlot source={p.icon ?? toneIcon(p.tone ?? 'info')} size={18} />
      <div>
        <strong>{p.title}</strong>
        {p.children}
      </div>
      {p.onClose && (
        <button type="button" aria-label={local('关闭', 'Close')} onClick={p.onClose}>
          <CloseIcon size={16} />
        </button>
      )}
    </div>
  )
}
export function Result(p: {
  title: string
  detail?: string
  tone?: Tone
  icon?: IconSource
  children?: Child
}) {
  return (
    <div role="status" class={'bx-result bx-tone-' + (p.tone ?? 'success')}>
      <IconSlot source={p.icon ?? toneIcon(p.tone ?? 'success')} size={32} />
      <strong>{p.title}</strong>
      {p.detail && <span>{p.detail}</span>}
      {p.children}
    </div>
  )
}
export function Progress(p: {
  value: number
  label: string
  max?: number
  tone?: Tone
  circle?: boolean
  showValue?: boolean
  format?: (percent: number) => string
  thickness?: number
}) {
  const percent = () =>
    Math.round(Math.min(1, Math.max(0, p.value / Math.max(0.001, p.max ?? 100))) * 100)
  return (
    <div
      class={'bx-progress bx-tone-' + (p.tone ?? 'primary')}
      data-circle={p.circle ? '' : undefined}
      role="progressbar"
      aria-label={p.label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent()}
      aria-valuetext={p.format?.(percent())}
    >
      {p.circle ? (
        <svg width="82" height="82" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle
            cx="20"
            cy="20"
            r="17"
            stroke="var(--bx-line)"
            stroke-width={Math.min(5, Math.max(1, (p.thickness ?? 6) / 2))}
          />
          <circle
            pathLength="100"
            cx="20"
            cy="20"
            r="17"
            stroke="var(--tone)"
            stroke-width={Math.min(5, Math.max(1, (p.thickness ?? 6) / 2))}
            stroke-linecap="round"
            transform="rotate(-90 20 20)"
            stroke-dasharray={percent() + ' 100'}
          />
        </svg>
      ) : (
        <div style={{ height: Math.max(1, p.thickness ?? 7) + 'px' }}>
          <i style={{ width: percent() + '%' }} />
        </div>
      )}
      {p.showValue !== false && <span>{p.format?.(percent()) ?? percent() + '%'}</span>}
    </div>
  )
}
export function Skeleton(p: {
  rows?: number
  avatar?: boolean
  animated?: boolean
  label?: string
  width?: number
}) {
  const local = useText()
  return (
    <div
      class="bx-skeleton"
      role="status"
      aria-label={p.label ?? local('加载中', 'Loading')}
      data-animated={p.animated === false ? undefined : ''}
      style={{ maxWidth: (p.width ?? 320) + 'px' }}
    >
      {p.avatar && <i />}
      <div>
        {Array.from({ length: Math.min(24, p.rows ?? 3) }, (_, i) => (
          <span style={{ width: i === 0 ? '62%' : i % 3 === 2 ? '78%' : '100%' }} />
        ))}
      </div>
    </div>
  )
}
export function Empty(p: { title?: string; detail?: string; icon?: IconSource; children?: Child }) {
  const local = useText()
  return (
    <div class="bx-empty">
      <IconSlot source={p.icon ?? EmptyIcon} size={30} />
      <strong>{p.title ?? local('暂无数据', 'No data')}</strong>
      {p.detail && <span>{p.detail}</span>}
      {p.children}
    </div>
  )
}
