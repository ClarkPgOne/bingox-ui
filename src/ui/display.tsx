import { useText, useConfig } from './config'
import { derived, effect, onCleanup, type Child } from 'bingox'
import { Avatar, type Tone } from './data'
import type { IconSource } from './icon'
import DownIcon from '@bingox/ui/icons/down'
import UpIcon from '@bingox/ui/icons/up'
import CloseIcon from '@bingox/ui/icons/close'
import DownloadIcon from '@bingox/ui/icons/download'
import ExpandIcon from '@bingox/ui/icons/expand'
import FileIcon from '@bingox/ui/icons/file'
import LeftIcon from '@bingox/ui/icons/left'
import RightIcon from '@bingox/ui/icons/right'
import { IconSlot } from './icon-slot'
import type { Model } from './forms'
import { CopyButton } from './foundation'
import { Dialog } from './feedback'

export function Statistic(p: {
  title: string
  value: number
  precision?: number
  prefix?: string
  suffix?: string
  trend?: number
  compact?: boolean
}) {
  const config = useConfig()
  return (
    <div class="bx-stat">
      <span>{p.title}</span>
      <strong>
        {p.prefix}
        {p.value.toLocaleString(config.locale || document.documentElement.lang || 'en', {
          notation: p.compact ? 'compact' : 'standard',
          minimumFractionDigits: p.precision,
          maximumFractionDigits: p.precision,
        })}
        {p.suffix && <small>{p.suffix}</small>}
      </strong>
      {p.trend != null && (
        <small class={p.trend < 0 ? 'bx-tone-danger' : 'bx-tone-success'}>
          {p.trend > 0 ? '+' : ''}
          {p.trend}%
        </small>
      )}
    </div>
  )
}
type Detail = { label: string; value: Child }
export function Descriptions(p: {
  items: Detail[]
  columns?: number
  vertical?: boolean
  bordered?: boolean
}) {
  return (
    <dl
      class="bx-descriptions"
      data-vertical={p.vertical ? '' : undefined}
      data-bordered={p.bordered ? '' : undefined}
      style={{ gridTemplateColumns: 'repeat(' + Math.max(1, p.columns ?? 1) + ',minmax(0,1fr))' }}
    >
      {p.items.map((item) => (
        <div>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Timeline(p: {
  items: { title: string; detail?: string; time?: string; tone?: Tone; icon?: IconSource }[]
  reverse?: boolean
}) {
  return (
    <ol class="bx-timeline">
      {(p.reverse ? [...p.items].reverse() : p.items).map((o) => (
        <li class={'bx-tone-' + (o.tone ?? 'primary')}>
          <i>{o.icon && <IconSlot source={o.icon} size={15} />}</i>
          <div>
            <strong>{o.title}</strong>
            {o.time && <small>{o.time}</small>}
            {o.detail && <div>{o.detail}</div>}
          </div>
        </li>
      ))}
    </ol>
  )
}
export function Collapse(
  p: Model<number[]> & {
    items: { title: string; content: Child; disabled?: boolean }[]
    accordion?: boolean
    plain?: boolean
  },
) {
  let current = p.defaultValue ?? []
  const active = derived(() => [...new Set(p.value ?? current)].filter((i) => !!p.items[i]))
  function toggle(i: number) {
    if (!p.items[i] || p.items[i].disabled) return
    const next = active.includes(i)
      ? active.filter((n) => n !== i)
      : p.accordion
        ? [i]
        : [...active, i]
    if (p.value === undefined) current = next
    p.onUpdateValue?.(next)
  }
  return (
    <div class="bx-collapse" data-plain={p.plain ? '' : undefined}>
      {p.items.map((o, i) => (
        <section>
          <button
            type="button"
            aria-expanded={active.includes(i)}
            disabled={o.disabled}
            onClick={() => toggle(i)}
          >
            {o.title}
            {active.includes(i) ? <UpIcon size={15} /> : <DownIcon size={15} />}
          </button>
          <div hidden={!active.includes(i)}>{o.content}</div>
        </section>
      ))}
    </div>
  )
}
export function Carousel(
  p: Model<number> & {
    items: Child[]
    label?: string
    loop?: boolean
    dots?: boolean
    autoplay?: boolean
    interval?: number
  },
) {
  const local = useText()
  let current = p.defaultValue ?? 0
  const index = derived(() => Math.max(0, Math.min(p.items.length - 1, p.value ?? current)))
  let hovering = false
  let focused = false
  effect(() => {
    if (
      !p.autoplay ||
      p.items.length < 2 ||
      hovering ||
      focused ||
      (p.loop === false && index === p.items.length - 1)
    )
      return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const timer = setInterval(
      () => {
        if (!document.hidden && !motion.matches) go(index + 1)
      },
      Math.max(1000, p.interval ?? 4000),
    )
    onCleanup(() => clearInterval(timer))
  })
  function go(n: number) {
    if (!p.items.length) return
    const target =
      p.loop === false
        ? Math.max(0, Math.min(n, p.items.length - 1))
        : (p.items.length + n) % p.items.length
    if (target === index) return
    if (p.value === undefined) current = target
    p.onUpdateValue?.(target)
  }
  return (
    <div
      class="bx-carousel"
      onPointerEnter={() => {
        hovering = true
      }}
      onPointerLeave={() => {
        hovering = false
      }}
      onFocusIn={() => {
        focused = true
      }}
      onFocusOut={() => {
        focused = false
      }}
      role="region"
      aria-label={p.label ?? local('轮播', 'Carousel')}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return
        // A slide may contain its own input, range, tabs or other keyboard widget.
        if ((e.target as HTMLElement).closest('.bx-carousel > div[aria-live]')) return
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          go(index + (e.key === 'ArrowLeft' ? -1 : 1))
        }
      }}
    >
      <button
        type="button"
        aria-label={local('上一项', 'Previous slide')}
        onClick={() => go(index - 1)}
        disabled={p.items.length < 2 || (p.loop === false && index === 0)}
      >
        <LeftIcon />
      </button>
      <div aria-live={p.autoplay && !hovering && !focused ? 'off' : 'polite'}>{p.items[index]}</div>
      <button
        type="button"
        aria-label={local('下一项', 'Next slide')}
        onClick={() => go(index + 1)}
        disabled={p.items.length < 2 || (p.loop === false && index === p.items.length - 1)}
      >
        <RightIcon />
      </button>
      {p.dots !== false && (
        <span>
          {p.items.map((_, i) => (
            <button
              type="button"
              aria-label={String(i + 1)}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
            />
          ))}
        </span>
      )}
    </div>
  )
}
export function AvatarGroup(p: {
  items: { name: string; src?: string; tone?: Tone }[]
  size?: number
  max?: number
  shape?: 'square' | 'circle'
}) {
  const count = derived(() => Math.max(0, p.max ?? p.items.length))
  return (
    <span class="bx-avatar-group">
      {p.items.slice(0, count).map((o) => (
        <Avatar name={o.name} tone={o.tone} src={o.src} size={p.size} shape={p.shape} />
      ))}
      {p.items.length > count && (
        <Avatar
          name={'+' + (p.items.length - count)}
          size={p.size}
          shape={p.shape}
          tone="neutral"
        />
      )}
    </span>
  )
}
export function List(p: {
  items: { title: string; detail?: string; icon?: IconSource; extra?: Child }[]
  bordered?: boolean
  compact?: boolean
  onSelect?: (index: number) => void
  label?: string
}) {
  return (
    <ul
      class="bx-list"
      aria-label={p.label}
      data-bordered={p.bordered ? '' : undefined}
      data-compact={p.compact ? '' : undefined}
    >
      {p.items.map((o, i) => (
        <li>
          {o.icon && <IconSlot source={o.icon} />}
          <div>
            {p.onSelect ? (
              <button type="button" onClick={() => p.onSelect?.(i)}>
                {o.title}
              </button>
            ) : (
              <strong>{o.title}</strong>
            )}
            {o.detail && <small>{o.detail}</small>}
          </div>
          {o.extra}
        </li>
      ))}
    </ul>
  )
}
export function Image(p: {
  src: string
  alt: string
  width?: number
  height?: number
  fit?: 'cover' | 'contain' | 'fill'
  preview?: boolean
  fallback?: Child
}) {
  const local = useText()
  let open = false
  let failed = false
  effect(() => {
    void p.src
    failed = false
  })
  effect(() => {
    if (!p.preview || failed) open = false
  })
  return (
    <span
      class="bx-image"
      style={{ width: (p.width ?? 160) + 'px', height: (p.height ?? 98) + 'px' }}
    >
      {failed ? (
        (p.fallback ?? p.alt)
      ) : (
        <img
          src={p.src}
          alt={p.alt}
          style={{ objectFit: p.fit ?? 'cover' }}
          onError={() => (failed = true)}
        />
      )}
      {p.preview && !failed && (
        <button
          type="button"
          aria-label={local('预览 ', 'Preview ') + p.alt}
          onClick={() => (open = true)}
        >
          <ExpandIcon size={15} />
        </button>
      )}
      {p.preview && (
        <Dialog size="lg" title={p.alt} bind:open={open}>
          {open && <img class="bx-full-image" src={p.src} alt={p.alt} />}
        </Dialog>
      )}
    </span>
  )
}
export function CodeBlock(p: {
  code: string
  language?: string
  copyable?: boolean
  lineNumbers?: boolean
  highlightLines?: number[]
  wrap?: boolean
}) {
  return (
    <div class="bx-code-block">
      <div>
        {p.language ?? 'Text'}
        {p.copyable !== false && <CopyButton text={p.code} iconOnly />}
      </div>
      <pre tabindex="0" data-wrap={p.wrap ? '' : undefined}>
        <code>
          {p.code.split('\n').map((line, i) => (
            <span data-highlight={p.highlightLines?.includes(i + 1) ? '' : undefined}>
              {p.lineNumbers && <i aria-hidden="true">{i + 1}</i>}
              {line || ' '}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
export function Countdown(p: {
  seconds: number
  paused?: boolean
  label?: string
  onFinish?: () => void
  showHours?: boolean
}) {
  let remaining = Math.max(0, Math.ceil(p.seconds))
  effect(() => {
    remaining = Math.max(0, Math.ceil(p.seconds))
  })
  effect(() => {
    if (p.paused || p.seconds <= 0) return
    const start = Date.now()
    const initial = { amount: 0 }
    // Take a single snapshot without resubscribing this effect to every tick.
    let timer: ReturnType<typeof setInterval>
    let disposed = false
    queueMicrotask(() => {
      if (disposed || !remaining) return
      initial.amount = remaining
      timer = setInterval(() => {
        remaining = Math.max(0, initial.amount - Math.floor((Date.now() - start) / 1000))
        if (!remaining) {
          clearInterval(timer)
          p.onFinish?.()
        }
      }, 250)
    })
    onCleanup(() => {
      disposed = true
      clearInterval(timer)
    })
  })
  const hours = derived(() => p.showHours || remaining >= 3600)
  const fmt = (n: number) => String(n).padStart(2, '0')
  return (
    <span class="bx-countdown" role="timer" aria-label={p.label}>
      {hours && fmt(Math.floor(remaining / 3600)) + ':'}
      {fmt(Math.floor(remaining / 60) % 60)}:{fmt(remaining % 60)}
    </span>
  )
}
export function FileCard(p: {
  name: string
  bytes?: number
  icon?: IconSource
  onRemove?: () => void
  href?: string
}) {
  const local = useText()
  function size(n: number) {
    return n >= 1048576
      ? (n / 1048576).toFixed(1) + ' MB'
      : n >= 1024
        ? (n / 1024).toFixed(1) + ' KB'
        : n + ' B'
  }
  return (
    <div class="bx-file">
      <IconSlot source={p.icon ?? FileIcon} size={22} />
      <div>
        <strong>{p.name}</strong>
        {p.bytes != null && <small>{size(p.bytes)}</small>}
      </div>
      {p.href && (
        <a download={p.name} href={p.href} aria-label={local('下载', 'Download')}>
          <DownloadIcon size={16} />
        </a>
      )}
      {p.onRemove && (
        <button type="button" onClick={p.onRemove} aria-label={local('移除', 'Remove')}>
          <CloseIcon size={16} />
        </button>
      )}
    </div>
  )
}
