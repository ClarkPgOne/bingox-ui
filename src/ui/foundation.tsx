import { useText } from './config'
import { derived, effect, onCleanup, type Child } from 'bingox'
import type { Content } from './basic'
import type { IconSource } from './icon'
import CheckIcon from '@bingox/ui/icons/check'
import CopyIcon from '@bingox/ui/icons/copy'
import WarningIcon from '@bingox/ui/icons/warning'
import ExternalIcon from '@bingox/ui/icons/external'
import { IconSlot } from './icon-slot'
import type { Model } from './forms'

export function ButtonGroup(p: Content & { label: string; vertical?: boolean }) {
  return (
    <div
      role="group"
      aria-label={p.label}
      class="bx-btn-group"
      data-vertical={p.vertical ? '' : undefined}
    >
      {p.children}
    </div>
  )
}
export function Link(
  p: Content & {
    href: string
    external?: boolean
    underline?: boolean
    icon?: IconSource
    disabled?: boolean
  },
) {
  return (
    <a
      class="bx-link"
      href={p.disabled ? undefined : p.href}
      data-underline={p.underline ? '' : undefined}
      aria-disabled={!!p.disabled}
      target={p.external ? '_blank' : undefined}
      rel={p.external ? 'noopener noreferrer' : undefined}
    >
      {p.icon && <IconSlot source={p.icon} size={16} />}
      {p.children}
      {p.external && <ExternalIcon size={15} />}
    </a>
  )
}
export function Highlight(p: { text: string; query: string; caseSensitive?: boolean }) {
  const parts = derived(() => {
    const normalize = (s: string) => (p.caseSensitive ? s : s.toLowerCase())
    const input = normalize(p.text),
      needle = normalize(p.query)
    const result: { text: string; hit: boolean }[] = []
    let from = 0,
      found = -1
    while (needle && (found = input.indexOf(needle, from)) >= 0) {
      result.push(
        { text: p.text.slice(from, found), hit: false },
        { text: p.text.slice(found, found + needle.length), hit: true },
      )
      from = found + needle.length
    }
    result.push({ text: p.text.slice(from), hit: false })
    return result
  })
  return (
    <span class="bx-highlight">
      {parts.map((part) => (part.hit ? <mark>{part.text}</mark> : part.text))}
    </span>
  )
}
export function Kbd(p: { keys: string[]; separator?: string; label?: string }) {
  return (
    <span class="bx-kbd" aria-label={p.label}>
      {p.keys.map((key, i) => (
        <span>
          {i > 0 && p.separator}
          <kbd>{key}</kbd>
        </span>
      ))}
    </span>
  )
}
export function CopyButton(p: {
  text: string
  label?: string
  copiedLabel?: string
  iconOnly?: boolean
  onCopy?: (ok: boolean) => void
}) {
  let state = 'idle'
  const job = { attempt: 0, timer: 0, disposed: false }
  effect(() => {
    void p.text
    job.attempt++
    clearTimeout(job.timer)
    state = 'idle'
  })
  const local = useText()
  const label = derived(() =>
    state === 'failed'
      ? local('复制失败', 'Copy failed')
      : state === 'done'
        ? (p.copiedLabel ?? local('已复制', 'Copied'))
        : (p.label ?? local('复制', 'Copy')),
  )
  async function copy() {
    const attempt = ++job.attempt
    let ok = false
    try {
      await navigator.clipboard.writeText(p.text)
      ok = true
    } catch {
      // A denied clipboard request is reported through onCopy below.
    }
    if (job.disposed) return
    // Report each attempt, but only show feedback for the current text and latest click.
    if (attempt === job.attempt) {
      state = ok ? 'done' : 'failed'
      clearTimeout(job.timer)
      job.timer = window.setTimeout(() => (state = 'idle'), 1600)
    }
    p.onCopy?.(ok)
  }
  onCleanup(() => {
    job.disposed = true
    clearTimeout(job.timer)
  })
  return (
    <button type="button" class="bx-copy" aria-label={label} aria-live="polite" onClick={copy}>
      {state === 'done' ? <CheckIcon size={15} /> : state === 'failed' ? <WarningIcon size={15} /> : <CopyIcon size={15} />}
      {!p.iconOnly && label}
    </button>
  )
}
export function AspectRatio(p: Content & { ratio?: number; width?: number }) {
  return (
    <div
      class="bx-aspect"
      style={{
        aspectRatio: String(Math.max(0.01, p.ratio ?? 16 / 9)),
        maxWidth: (p.width ?? 360) + 'px',
      }}
    >
      {p.children}
    </div>
  )
}
export function ScrollArea(p: Content & { label: string; height?: number; horizontal?: boolean }) {
  return (
    <div
      class="bx-scroll"
      role="region"
      tabindex="0"
      aria-label={p.label}
      data-horizontal={p.horizontal ? '' : undefined}
      style={{ maxHeight: (p.height ?? 180) + 'px' }}
    >
      {p.children}
    </div>
  )
}
export function Splitter(
  p: Model<number> & {
    first: Child
    second: Child
    label?: string
    vertical?: boolean
    height?: number
    min?: number
  },
) {
  const bounds = derived(() => Math.min(49, Math.max(0, p.min ?? 15)))
  let current = p.defaultValue ?? 45
  const ratio = derived(() => Math.max(bounds, Math.min(100 - bounds, p.value ?? current)))
  function change(n: number) {
    const next = Math.min(100 - bounds, Math.max(bounds, Math.round(n)))
    if (!Number.isFinite(next) || next === ratio) return
    if (p.value === undefined) current = next
    p.onUpdateValue?.(next)
  }
  function drag(e: PointerEvent) {
    const handle = e.currentTarget as HTMLElement
    if (!handle.hasPointerCapture(e.pointerId)) return
    const rect = handle.parentElement!.getBoundingClientRect()
    change(
      100 *
        (p.vertical ? (e.clientY - rect.top) / rect.height : (e.clientX - rect.left) / rect.width),
    )
  }
  return (
    <div
      class="bx-split"
      data-vertical={p.vertical ? '' : undefined}
      style={{ height: (p.height ?? 144) + 'px' }}
    >
      <div style={{ flexBasis: 'calc(' + ratio + '% - 5px)' }}>{p.first}</div>
      <span
        role="separator"
        tabindex="0"
        aria-label={p.label ?? 'Resize'}
        aria-orientation={p.vertical ? 'horizontal' : 'vertical'}
        aria-valuenow={ratio}
        aria-valuemin={bounds}
        aria-valuemax={100 - bounds}
        onPointerDown={(e: PointerEvent) =>
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        }
        onPointerMove={drag}
        onKeyDown={(e: KeyboardEvent) => {
          const to = {
            ArrowLeft: ratio - 5,
            ArrowUp: ratio - 5,
            ArrowRight: ratio + 5,
            ArrowDown: ratio + 5,
            Home: bounds,
            End: 100 - bounds,
          }[e.key]
          if (to != null) {
            e.preventDefault()
            change(to)
          }
        }}
      />
      <div>{p.second}</div>
    </div>
  )
}
export function Affix(p: Content & { offset?: number; bottom?: boolean }) {
  return (
    <div
      class="bx-sticky"
      style={{
        top: p.bottom ? 'auto' : (p.offset ?? 0) + 'px',
        bottom: p.bottom ? (p.offset ?? 0) + 'px' : 'auto',
      }}
    >
      {p.children}
    </div>
  )
}
export function Watermark(
  p: Content & { text: string; angle?: number; opacity?: number; gap?: number },
) {
  const id = 'bx-watermark-' + ++watermarkId
  const spacing = derived(() => Math.max(64, p.gap ?? 136))
  return (
    <div class="bx-watermark">
      {p.children}
      <svg
        width="100%"
        height="100%"
        aria-hidden="true"
        style={{ opacity: Math.max(0, Math.min(1, p.opacity ?? 0.12)) }}
      >
        <defs>
          <pattern
            id={id}
            patternUnits="userSpaceOnUse"
            width={spacing}
            height={spacing * 0.6}
            patternTransform={'rotate(' + (p.angle ?? -24) + ')'}
          >
            <text x="0" y="18" fill="currentColor" font-size="13" font-weight="600">
              {p.text}
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={'url(#' + id + ')'} />
      </svg>
    </div>
  )
}
let watermarkId = 0
