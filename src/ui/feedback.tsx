import { effect, onCleanup, type Child } from 'bingox'
import { useText } from './config'
import { Icon, type IconName } from './icon'
import type { Tone } from './data'

export interface OverlayProps {
  size?: 'sm' | 'md' | 'lg'
  title: string
  open: boolean
  onUpdateOpen: (open: boolean) => void
  children?: Child
  closeLabel?: string
  closeOnBackdrop?: boolean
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
  dialog.addEventListener('close', restore)
  effect(() => {
    const open = p.open
    // Ref callbacks run before the view is inserted.
    queueMicrotask(() => {
      if (!active || !dialog.isConnected || dialog.open === open) return
      if (open) {
        previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
        dialog.showModal()
      } else {
        dialog.close()
        restore()
      }
    })
  })
  onCleanup(() => {
    active = false
    dialog.removeEventListener('close', restore)
    dialog.close()
    restore()
  })
}

export function Dialog(p: OverlayProps) {
  const local = useText()
  return (
    <dialog
      class="bx-overlay"
      data-size={p.size}
      aria-label={p.title}
      ref={(el) => connect(el, p)}
      onCancel={() => p.onUpdateOpen(false)}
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
            <Icon name="close" />
          </button>
        </header>
        {p.children}
      </div>
    </dialog>
  )
}

export function Drawer(p: OverlayProps & { placement?: 'left' | 'right' | 'bottom' }) {
  const local = useText()
  return (
    <dialog
      class="bx-overlay bx-drawer"
      data-size={p.size}
      data-placement={p.placement}
      aria-label={p.title}
      ref={(el) => connect(el, p)}
      onCancel={() => p.onUpdateOpen(false)}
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
            <Icon name="close" />
          </button>
        </header>
        {p.children}
      </div>
    </dialog>
  )
}

export function Message(p: { tone?: Tone; children?: Child; icon?: IconName }) {
  return (
    <span role="status" class={'bx-msg bx-tone-' + (p.tone ?? 'success')}>
      <Icon name={!p.tone || p.tone === 'success' ? 'success' : 'info'} />
      {p.children}
    </span>
  )
}

export function Notification(p: {
  title: string
  children?: Child
  icon?: IconName
  onClose?: () => void
  closeLabel?: string
}) {
  const local = useText()
  return (
    <section role="status" class="bx-note">
      <Icon name={p.icon ?? 'bell'} />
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
          <Icon name="close" size={16} />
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
