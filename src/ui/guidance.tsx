import CloseIcon from '@bingox/ui/icons/close'
import { derived, effect, onCleanup, type Child } from 'bingox'
import { attachMenu } from './popup'
import { useConfig } from './config'

export function HoverCard(p: {
  trigger: Child
  children?: Child
  label?: string
  openDelay?: number
  closeDelay?: number
  width?: number
  align?: 'start' | 'center' | 'end'
  offset?: number
  disabled?: boolean
  open?: boolean
  onUpdateOpen?: (open: boolean) => void
  placement?: 'top' | 'bottom'
}) {
  let current = false
  const open = derived(() => !p.disabled && (p.open ?? current))
  function set(v: boolean) {
    if (p.disabled || v === open) return
    if (p.open === undefined) current = v
    p.onUpdateOpen?.(v)
  }
  const refs = {} as { button: HTMLButtonElement; timer: ReturnType<typeof setTimeout> }
  function stop() {
    clearTimeout(refs.timer)
  }
  function show(delay: number) {
    stop()
    refs.timer = setTimeout(() => {
      set(true)
    }, delay)
  }
  function hide() {
    stop()
    set(false)
  }
  function leave() {
    stop()
    refs.timer = setTimeout(() => {
      if (!refs.button.parentElement?.contains(document.activeElement)) hide()
    }, p.closeDelay ?? 180)
  }
  onCleanup(stop)
  effect(() => {
    if (!p.disabled) return
    stop()
    if (current) {
      current = false
      p.onUpdateOpen?.(false)
    }
  })
  return (
    <span
      class="bx-hover"
      onPointerEnter={() => show(p.openDelay ?? 260)}
      onPointerLeave={leave}
      onFocusIn={stop}
      onFocusOut={leave}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          e.stopPropagation()
          refs.button.focus({ preventScroll: true })
          hide()
        }
      }}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        disabled={p.disabled}
        ref={(el) => {
          refs.button = el
        }}
        aria-expanded={open}
        aria-label={p.label}
        onFocus={() => {
          stop()
          set(true)
        }}
        onClick={() => {
          stop()
          set(true)
        }}
      >
        {p.trigger}
      </button>
      {open && (
        <span
          class="bx-float bx-hover-card"
          tabindex="-1"
          role="dialog"
          aria-label={p.label}
          popover="manual"
          onPointerEnter={stop}
          onPointerLeave={leave}
          ref={(el) =>
            attachMenu(
              el,
              refs.button,
              hide,
              p.width ?? 268,
              380,
              p.placement === 'top',
              p.align,
              p.offset,
            )
          }
        >
          {p.children}
        </span>
      )}
    </span>
  )
}
export interface TourStep {
  target?: string | (() => HTMLElement | null)
  title: string
  description?: Child
  placement?: 'top' | 'bottom' | 'left' | 'right'
  cover?: Child
}
export function Tour(p: {
  steps: TourStep[]
  startIndex?: number
  gap?: number
  maskColor?: string
  indicator?: 'steps' | 'dots'
  nextLabel?: string
  finishLabel?: string
  skipLabel?: string
  onSkip?: () => void
  open: boolean
  onUpdateOpen: (value: boolean) => void
  onFinish?: () => void
  onStepChange?: (index: number) => void
}) {
  const config = useConfig()
  const zh = derived(() => (config.locale ?? document.documentElement.lang).startsWith('zh'))
  const initial = () => Math.max(0, Math.min(p.steps.length - 1, Math.trunc(p.startIndex ?? 0)))
  let position = initial()
  const index = derived(() => Math.max(0, Math.min(position, p.steps.length - 1)))
  const active = derived(() => p.steps[index])
  const last = derived(() => index === p.steps.length - 1)
  function end(done = false) {
    p.onUpdateOpen(false)
    if (done) p.onFinish?.()
  }
  function step(delta: number) {
    if (delta > 0 && last) {
      end(true)
      return
    }
    const next = index + delta
    if (next < 0 || next >= p.steps.length) return
    position = next
    p.onStepChange?.(next)
  }
  function connect(dialog: HTMLDialogElement) {
    let previous: HTMLElement | null = null
    const shade = dialog.querySelector<HTMLElement>('.bx-tour-target')!
    const card = dialog.querySelector<HTMLElement>('section')!
    function target() {
      const selector = active?.target
      if (typeof selector === 'function') return selector()
      if (!selector) return null
      try {
        return (
          dialog.parentElement?.querySelector<HTMLElement>(selector) ??
          document.querySelector<HTMLElement>(selector)
        )
      } catch {
        return null
      }
    }
    function place() {
      if (!dialog.open) return
      const box = target()?.getBoundingClientRect()
      const w = dialog.clientWidth,
        h = dialog.clientHeight
      const width = card.offsetWidth,
        height = card.offsetHeight
      const hasTarget = box && box.width && box.height
      const gap = Math.max(0, p.gap ?? 5)
      const x = hasTarget ? box.left - gap : w / 2,
        y = hasTarget ? box.top - gap : h / 2
      const tw = hasTarget ? box.width + gap * 2 : 0,
        th = hasTarget ? box.height + gap * 2 : 0
      Object.assign(shade.style, {
        left: x + 'px',
        top: y + 'px',
        width: tw + 'px',
        height: th + 'px',
      })
      let left = x + (tw - width) / 2
      let top = (h - height) / 2
      if (hasTarget) {
        const placement = active?.placement
        if (placement === 'left' && x - width >= 20) {
          left = x - width - 12
          top = y + (th - height) / 2
        } else if (placement === 'right' && x + tw + width + 20 <= w) {
          left = x + tw + 12
          top = y + (th - height) / 2
        } else
          top =
            (placement === 'top' && y - height >= 20) ||
            (y + th + height + 20 > h && y > h - y - th)
              ? y - height - 12
              : y + th + 12
      }
      card.style.left = Math.max(8, Math.min(left, w - width - 8)) + 'px'
      card.style.top = Math.max(8, Math.min(top, h - height - 8)) + 'px'
    }
    const events = new AbortController(),
      signal = events.signal
    const resize = new ResizeObserver(place)
    function update() {
      if (signal.aborted || !dialog.isConnected || !dialog.open) return
      const el = target()
      el?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
      resize.disconnect()
      resize.observe(card)
      if (el) resize.observe(el)
      place()
    }
    effect(() => {
      const visible = p.open
      void active
      void p.startIndex
      void p.gap
      queueMicrotask(() => {
        if (signal.aborted || !dialog.isConnected) return
        if (visible && p.steps.length) {
          if (!dialog.open) {
            previous = document.activeElement as HTMLElement | null
            dialog.showModal()
          }
          update()
        } else {
          if (dialog.open) {
            dialog.close()
            previous?.focus({ preventScroll: true })
          }
          position = initial()
        }
      })
    })
    window.addEventListener('resize', place, { signal })
    document.addEventListener('scroll', place, { capture: true, signal })
    onCleanup(() => {
      events.abort()
      resize.disconnect()
      dialog.close()
    })
  }
  return (
    <dialog
      ref={connect}
      class="bx-tour"
      aria-label={active?.title}
      onCancel={(e: Event) => {
        e.preventDefault()
        end()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          step(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <div
        class="bx-tour-target"
        aria-hidden="true"
        style={{ '--bx-tour-mask': p.maskColor ?? '' }}
      />
      <section aria-live="polite">
        <header>
          <strong>{active?.title}</strong>
          <button type="button" aria-label={zh ? '关闭' : 'Close'} onClick={() => end()}>
            <CloseIcon size={16} />
          </button>
        </header>
        {active?.cover != null && <aside>{active.cover}</aside>}
        <div>{active?.description}</div>
        <footer>
          <small aria-label={index + 1 + ' / ' + p.steps.length}>
            {p.indicator === 'dots'
              ? p.steps.map((_, i) => <i data-active={i === index ? '' : undefined} />)
              : index + 1 + ' / ' + p.steps.length}
          </small>
          {p.skipLabel && !last && (
            <button
              type="button"
              class="bx-btn bx-btn-text bx-sm"
              onClick={() => {
                end()
                p.onSkip?.()
              }}
            >
              {p.skipLabel}
            </button>
          )}
          {index > 0 && (
            <button class="bx-btn bx-btn-default bx-sm" type="button" onClick={() => step(-1)}>
              {zh ? '上一步' : 'Back'}
            </button>
          )}
          <button class="bx-btn bx-btn-primary bx-sm" type="button" onClick={() => step(1)}>
            {last
              ? (p.finishLabel ?? (zh ? '完成' : 'Finish'))
              : (p.nextLabel ?? (zh ? '下一步' : 'Next'))}
          </button>
        </footer>
      </section>
    </dialog>
  )
}
