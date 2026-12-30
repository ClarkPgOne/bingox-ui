import { derived, effect, onCleanup, signal, For, type Child } from 'bingox'
import { useText } from './config'
import InfoIcon from '@bingox/ui/icons/info'
import SuccessIcon from '@bingox/ui/icons/success'
import WarningIcon from '@bingox/ui/icons/warning'
import CloseIcon from '@bingox/ui/icons/close'
import { Button } from './basic'
import { useValueModel } from './model'
import type { Model } from './forms'
import { attachMenu } from './popup'

type Position = 'top' | 'bottom' | 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left'
type ToastItem = {
  id: number
  message: string
  tone?: 'success' | 'danger' | 'info' | 'warning'
  duration?: number
  action?: string
  onAction?: () => void
}
export function createToasts() {
  let id = 0
  const rows = signal<ToastItem[]>([])
  return {
    get items() {
      return rows.value
    },
    push(message: string, options: Omit<ToastItem, 'message' | 'id'> = {}) {
      const item = { ...options, message, id: ++id }
      rows.value = [...rows.value, item]
      return item.id
    },
    dismiss(key: number) {
      rows.value = rows.value.filter((r) => r.id !== key)
    },
    clear() {
      rows.value = []
    },
  }
}
type ToastQueue = ReturnType<typeof createToasts>
function Bubble(p: { item: ToastItem; close: () => void; message: string }) {
  const local = useText()
  const state = {
    time: p.item.duration ?? 3500,
    started: 0,
    timer: 0,
    hover: false,
    focus: false,
    x: 0,
  }
  function pause() {
    if (state.timer) {
      window.clearTimeout(state.timer)
      state.timer = 0
      state.time = Math.max(1, state.time - Date.now() + state.started)
    }
  }
  function resume() {
    if (state.timer || state.hover || state.focus || state.time <= 0 || document.hidden) return
    state.started = Date.now()
    state.timer = window.setTimeout(p.close, state.time)
  }
  const events = new AbortController()
  window.addEventListener('blur', pause, { signal: events.signal })
  window.addEventListener('focus', resume, { signal: events.signal })
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume), {
    signal: events.signal,
  })
  resume()
  onCleanup(() => {
    pause()
    events.abort()
  })
  return (
    <div
      class="bx-bubble"
      role={p.item.tone === 'danger' ? 'alert' : 'status'}
      data-tone={p.item.tone ?? 'info'}
      onPointerEnter={() => {
        state.hover = true
        pause()
      }}
      onPointerLeave={() => {
        state.hover = false
        resume()
      }}
      onPointerDown={(e) => {
        state.x = e.clientX
      }}
      onPointerUp={(e) => {
        if (Math.abs(e.clientX - state.x) > 55) p.close()
      }}
      onFocusIn={() => {
        state.focus = true
        pause()
      }}
      onFocusOut={() => {
        state.focus = false
        resume()
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          e.preventDefault()
          p.close()
        }
      }}
    >
      {p.item.tone === 'success' ? <SuccessIcon size={17} /> : p.item.tone === 'danger' || p.item.tone === 'warning' ? <WarningIcon size={17} /> : <InfoIcon size={17} />}
      <span>{p.message}</span>
      {p.item.action && (
        <button
          type="button"
          onClick={() => {
            p.item.onAction?.()
            p.close()
          }}
        >
          {p.item.action}
        </button>
      )}
      <button type="button" aria-label={local('关闭', 'Close')} onClick={p.close}>
        <CloseIcon size={15} />
      </button>
    </div>
  )
}
// Each host owns its timers. Scope a queue to a page or supply it from the application root.
export function Toast(p: {
  queue: ToastQueue
  formatMessage?: (message: string) => string
  position?: Position
  limit?: number
  inline?: boolean
  label?: string
}) {
  const local = useText()
  return (
    <section
      aria-label={p.label ?? local('消息', 'Notifications')}
      class="bx-toast"
      data-inline={p.inline ? '' : undefined}
      data-position={p.position ?? 'bottom-right'}
    >
      <For each={p.queue.items.slice(0, Math.max(1, p.limit ?? 3))} by={(item) => item.id}>
        {(item) => (
          <Bubble
            item={item()}
            message={p.formatMessage?.(item().message) ?? item().message}
            close={() => p.queue.dismiss(item().id)}
          />
        )}
      </For>
    </section>
  )
}

export function OverflowList(p: {
  items: string[]
  max?: number
  label?: string
  onSelect?: (item: string) => void
  fromStart?: boolean
}) {
  const t = useText()
  const refs = {} as { container: HTMLElement; more: HTMLButtonElement; measure: HTMLElement }
  let fit = 0,
    open = false
  const cut = derived(() =>
    Math.min(fit, p.items.length, p.max == null ? Infinity : Math.max(0, p.max)),
  )
  const visible = derived(() =>
    p.fromStart ? p.items.slice(p.items.length - cut) : p.items.slice(0, cut),
  )
  const extra = derived(() =>
    p.fromStart ? p.items.slice(0, p.items.length - cut) : p.items.slice(cut),
  )
  effect(() => {
    if (!extra.length) open = false
  })
  function measure() {
    if (!refs.container?.isConnected || !refs.measure) return
    let space = refs.container.clientWidth
    const sizes = Array.from(refs.measure.children, (c) => c.getBoundingClientRect().width + 6)
    if (sizes.reduce((a, b) => a + b, 0) > space + 6 || p.items.length > (p.max ?? Infinity))
      space -= 52
    let n = 0
    for (const size of sizes) {
      space -= size
      if (space < -6) break
      n++
    }
    fit = n
  }
  function connect(el: HTMLDivElement) {
    refs.container = el
    const observer = new ResizeObserver(measure)
    queueMicrotask(() => {
      if (el.isConnected) {
        observer.observe(el)
        observer.observe(refs.measure)
        measure()
      }
    })
    onCleanup(() => observer.disconnect())
  }
  effect(() => {
    void p.items
    void p.max
    queueMicrotask(measure)
  })
  function pick(v: string) {
    open = false
    p.onSelect?.(v)
  }
  return (
    <div
      class="bx-overflow"
      dir={p.fromStart ? 'rtl' : undefined}
      ref={connect}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          e.stopPropagation()
          open = false
          refs.more.focus()
        }
      }}
    >
      <div
        class="bx-overflow-ruler"
        aria-hidden="true"
        ref={(el) => {
          refs.measure = el
        }}
      >
        {p.items.map((v) => (
          <span>{v}</span>
        ))}
      </div>
      {(p.fromStart ? [...visible].reverse() : visible).map((v) =>
        p.onSelect ? (
          <button type="button" onClick={() => pick(v)}>
            {v}
          </button>
        ) : (
          <span>{v}</span>
        ),
      )}
      {extra.length > 0 && (
        <button
          type="button"
          ref={(el) => {
            refs.more = el
          }}
          aria-label={(p.label ?? t('更多', 'More')) + ' ' + extra.length}
          aria-expanded={open}
          onClick={() => (open = !open)}
        >
          +{extra.length}
        </button>
      )}
      {open && extra.length > 0 && (
        <div
          class="bx-float bx-overflow-panel"
          popover="manual"
          ref={(el) => attachMenu(el, refs.more, () => (open = false), 188)}
        >
          {extra.map((v) =>
            p.onSelect ? (
              <button
                type="button"
                onClick={() => {
                  pick(v)
                  refs.more.focus()
                }}
              >
                {v}
              </button>
            ) : (
              <span>{v}</span>
            ),
          )}
        </div>
      )}
    </div>
  )
}

export function Marquee(
  p: Model<boolean> & {
    children: Child
    duration?: number
    reverse?: boolean
    label?: string
    pauseOnHover?: boolean
  },
) {
  const state = useValueModel(p, p.defaultValue ?? true)
  const t = useText()
  return (
    <div
      class="bx-marquee"
      data-playing={state.value ? '' : undefined}
      data-hover={p.pauseOnHover === false ? undefined : ''}
      aria-label={p.label}
      role="group"
    >
      <div>
        <div
          style={{
            animationDuration: Math.max(1, p.duration ?? 14) + 's',
            animationDirection: p.reverse ? 'reverse' : 'normal',
          }}
        >
          {p.children}
        </div>
      </div>
      <button
        type="button"
        aria-label={state.value ? t('暂停', 'Pause') : t('播放', 'Play')}
        onClick={() => (state.value = !state.value)}
      >
        {state.value ? 'Ⅱ' : '▷'}
      </button>
    </div>
  )
}

export function InfiniteScroll(p: {
  children: Child
  label?: string
  hasMore: boolean
  onLoad: () => void | Promise<void>
  loading?: boolean
  height?: number
  threshold?: number
  manual?: boolean
  endText?: string
}) {
  const t = useText()
  let waiting = false,
    failed = false
  async function load() {
    if (waiting || p.loading || !p.hasMore) return
    waiting = true
    failed = false
    try {
      await p.onLoad()
    } catch {
      failed = true
    } finally {
      waiting = false
    }
  }
  return (
    <div
      class="bx-infinite"
      tabindex="0"
      role="region"
      aria-label={p.label ?? t('滚动加载', 'Infinite scroll')}
      aria-busy={waiting || p.loading}
      style={{ height: Math.max(72, p.height ?? 196) + 'px' }}
      onScroll={(e: Event) => {
        const el = e.currentTarget as HTMLDivElement
        if (
          !p.manual &&
          !failed &&
          el.scrollHeight - el.scrollTop - el.clientHeight <= (p.threshold ?? 32)
        )
          void load()
      }}
    >
      {p.children}
      <div aria-live="polite">
        {p.hasMore ? (
          <Button
            variant="text"
            size="sm"
            disabled={waiting || p.loading}
            onClick={() => void load()}
          >
            {waiting || p.loading
              ? t('加载中…', 'Loading…')
              : failed
                ? t('重试', 'Retry')
                : t('加载更多', 'Load more')}
          </Button>
        ) : (
          (p.endText ?? t('已全部加载', 'End of list'))
        )}
      </div>
    </div>
  )
}
