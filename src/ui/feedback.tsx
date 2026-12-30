import { effect, onCleanup, type Child } from 'bingox'
import { useText } from './config'
import type { IconSource } from './icon'
import InfoIcon from '@bingox/ui/icons/info'
import SuccessIcon from '@bingox/ui/icons/success'
import BellIcon from '@bingox/ui/icons/bell'
import CloseIcon from '@bingox/ui/icons/close'
import { IconSlot } from './icon-slot'
import type { Tone } from './data'

export interface OverlayProps {
  size?: 'sm' | 'md' | 'lg'
  title: string
  open: boolean
  onUpdateOpen: (open: boolean) => void
  children?: Child
  closeLabel?: string
  footer?: Child
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
}

function connect(dialog: HTMLDialogElement, p: OverlayProps) {
  let active = true
  let previous: HTMLElement | null = null
  function restore() {
    const target = previous
    previous = null
    if (
      target?.isConnected &&
      (document.activeElement === document.body || dialog.contains(document.activeElement))
    )
      target.focus({ preventScroll: true })
  }
  function sync() {
    if (!active || !dialog.isConnected || dialog.open === p.open) return
    if (p.open) {
      previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.showModal()
    } else {
      dialog.close()
      restore()
    }
  }
  function closed() {
    // close() and forms with method="dialog" bypass cancel and backdrop clicks.
    if (dialog.open) return
    restore()
    if (!p.open) return
    p.onUpdateOpen(false)
    // A controlled parent can decline the native close.
    queueMicrotask(sync)
  }
  dialog.addEventListener('close', closed)
  effect(() => {
    void p.open
    queueMicrotask(sync)
  })
  onCleanup(() => {
    active = false
    dialog.removeEventListener('close', closed)
    dialog.close()
    restore()
  })
}

export function Dialog(p: OverlayProps & { draggable?: boolean; fullscreen?: boolean }) {
  const start = { x: 0, y: 0 }
  let x = 0,
    y = 0
  effect(() => {
    if (!p.open || p.fullscreen) {
      x = 0
      y = 0
    }
  })
  const local = useText()
  return (
    <dialog
      class="bx-overlay"
      data-fullscreen={p.fullscreen ? '' : undefined}
      style={{ translate: x + 'px ' + y + 'px' }}
      data-size={p.size}
      aria-label={p.title}
      ref={(el) => connect(el, p)}
      onCancel={(e: Event) => {
        e.preventDefault()
        if (p.closeOnEscape !== false) p.onUpdateOpen(false)
      }}
      onClick={(e) => {
        if (p.closeOnBackdrop !== false && e.target === e.currentTarget) p.onUpdateOpen(false)
      }}
    >
      <div>
        <header
          data-draggable={p.draggable && !p.fullscreen ? '' : undefined}
          onPointerDown={(e) => {
            if (!p.draggable || p.fullscreen || e.target !== e.currentTarget) return
            start.x = e.clientX - x
            start.y = e.clientY - y
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e: PointerEvent) => {
            const header = e.currentTarget as HTMLElement
            if (!header.hasPointerCapture(e.pointerId)) return
            const box = header.closest('dialog')!.getBoundingClientRect()
            const w = Math.max(0, (innerWidth - box.width) / 2),
              h = Math.max(0, (innerHeight - box.height) / 2)
            x = Math.min(w, Math.max(-w, e.clientX - start.x))
            y = Math.min(h, Math.max(-h, e.clientY - start.y))
          }}
        >
          {p.title}
          <button
            type="button"
            aria-label={p.closeLabel ?? local('关闭', 'Close')}
            onClick={() => p.onUpdateOpen(false)}
          >
            <CloseIcon />
          </button>
        </header>
        {p.children}
        {p.footer != null && <footer>{p.footer}</footer>}
      </div>
    </dialog>
  )
}

export function Drawer(
  p: OverlayProps & {
    placement?: 'left' | 'right' | 'bottom'
    resizable?: boolean
    width?: number
  },
) {
  const local = useText()
  return (
    <dialog
      class="bx-overlay bx-drawer"
      style={{
        width: p.width && p.placement !== 'bottom' ? p.width + 'px' : '',
        resize: p.resizable ? (p.placement === 'bottom' ? 'vertical' : 'horizontal') : '',
        overflow: 'auto',
      }}
      data-size={p.size}
      data-placement={p.placement}
      aria-label={p.title}
      ref={(el) => connect(el, p)}
      onCancel={(e: Event) => {
        e.preventDefault()
        if (p.closeOnEscape !== false) p.onUpdateOpen(false)
      }}
      onClick={(e) => {
        if (p.closeOnBackdrop !== false && e.target === e.currentTarget) p.onUpdateOpen(false)
      }}
    >
      <div>
        <header>
          {p.title}
          <button
            type="button"
            aria-label={p.closeLabel ?? local('关闭', 'Close')}
            onClick={() => p.onUpdateOpen(false)}
          >
            <CloseIcon />
          </button>
        </header>
        {p.children}
        {p.footer != null && <footer>{p.footer}</footer>}
      </div>
    </dialog>
  )
}

export function Message(p: { tone?: Tone; children?: Child; icon?: IconSource }) {
  return (
    <span role="status" class={'bx-msg bx-tone-' + (p.tone ?? 'success')}>
      <IconSlot source={p.icon ?? (!p.tone || p.tone === 'success' ? SuccessIcon : InfoIcon)} />
      {p.children}
    </span>
  )
}

export function Notification(p: {
  title: string
  children?: Child
  icon?: IconSource
  onClose?: () => void
  closeLabel?: string
}) {
  const local = useText()
  return (
    <section role="status" class="bx-note">
      <IconSlot source={p.icon ?? BellIcon} />
      <div>
        <strong>{p.title}</strong>
        {p.children}
      </div>
      {p.onClose && (
        <button
          type="button"
          aria-label={p.closeLabel ?? local('关闭', 'Close')}
          onClick={p.onClose}
        >
          <CloseIcon size={16} />
        </button>
      )}
    </section>
  )
}

export function Loading(p: { label?: string; size?: number }) {
  return (
    <span role="status" class="bx-loading" aria-label={p.label ?? 'Loading'}>
      <span class="bx-spinner" style={{ fontSize: (p.size ?? 20) + 'px' }} />
      {p.label}
    </span>
  )
}
