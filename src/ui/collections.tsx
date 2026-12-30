import DownloadIcon from '@bingox/ui/icons/download'
import ResetIcon from '@bingox/ui/icons/reset'
import SuccessIcon from '@bingox/ui/icons/success'
import { derived, effect, nextTick, type Child } from 'bingox'
import { visibleRange } from './window'
import { qrPaths } from './icon-paths'
import { useConfig } from './config'
import type QRFactory from 'qrcode-generator'

export function VirtualList(p: {
  count: number
  renderItem: (index: number) => Child
  height?: number
  rowHeight?: number
  itemHeight?: (index: number) => number
  storageKey?: string
  overscan?: number
  striped?: boolean
  empty?: Child
  onEndReached?: () => void
  scrollAlign?: 'start' | 'center' | 'end'
  label?: string
  scrollToIndex?: number
  onRangeChange?: (start: number, end: number) => void
}) {
  const refs = {} as { box: HTMLDivElement; reached?: number }
  let top = 0
  const count = derived(() => Math.max(0, Math.trunc(p.count)))
  const height = derived(() => Math.max(1, p.height ?? 240))
  const size = derived(() => Math.max(1, p.rowHeight ?? 40))
  const offsets = derived(() => {
    if (!p.itemHeight) return
    const prefix = [0]
    for (let i = 0; i < count; i++) prefix.push(prefix[i] + Math.max(1, p.itemHeight(i) || size))
    return prefix
  })
  const startOf = (n: number) => offsets?.[n] ?? n * size
  const sizeOf = (n: number) => startOf(n + 1) - startOf(n)
  const range = derived(() => {
    if (!offsets) return visibleRange(count, top, height, size, p.overscan)
    function locate(y: number) {
      let lo = 0,
        hi = count
      while (lo < hi) {
        const mid = (lo + hi) >>> 1
        if (startOf(mid + 1) <= y) lo = mid + 1
        else hi = mid
      }
      return lo
    }
    const extra = Math.max(0, Math.floor(p.overscan ?? 3))
    return {
      start: Math.max(0, locate(top) - extra),
      end: Math.min(count, locate(top + height) + 1 + extra),
    }
  })
  effect(() => {
    const index = p.scrollToIndex
    if (index == null) return
    const target = Math.max(0, Math.min(count - 1, Math.floor(index)))
    const free = height - sizeOf(target)
    const offset = p.scrollAlign === 'center' ? free / 2 : p.scrollAlign === 'end' ? free : 0
    const next = startOf(target) - offset
    nextTick().then(() => {
      if (refs.box) refs.box.scrollTop = next
    })
  })
  const previous = { start: -1, end: -1 }
  effect(() => {
    const { start, end } = range
    if (start === previous.start && end === previous.end) return
    previous.start = start
    previous.end = end
    p.onRangeChange?.(start, end)
  })
  effect(() => {
    // A reload may end at the same item count as the preceding list.
    if (count !== refs.reached) refs.reached = undefined
  })
  return (
    <div
      class="bx-virtual"
      data-striped={p.striped ? '' : undefined}
      ref={(el) => {
        refs.box = el
        if (p.storageKey && p.scrollToIndex == null)
          nextTick().then(() => {
            try {
              el.scrollTop = Number(sessionStorage.getItem('bx-scroll:' + p.storageKey)) || 0
            } catch {}
          })
      }}
      role="list"
      tabindex="0"
      aria-label={p.label}
      style={{ height: height + 'px' }}
      onScroll={(e: Event) => {
        const el = e.currentTarget as HTMLElement
        top = el.scrollTop
        if (p.storageKey)
          try {
            sessionStorage.setItem('bx-scroll:' + p.storageKey, String(top))
          } catch {}
        if (count > 0 && top + el.clientHeight >= el.scrollHeight - 1 && refs.reached !== count) {
          refs.reached = count
          p.onEndReached?.()
        }
      }}
    >
      {count === 0 && (
        <div class="bx-virtual-empty" role="status">
          {p.empty}
        </div>
      )}
      <div style={{ height: startOf(count) + 'px', paddingTop: startOf(range.start) + 'px' }}>
        {Array.from({ length: range.end - range.start }, (_, i) => i + range.start).map((index) => (
          <div
            role="listitem"
            data-even={index % 2 ? '' : undefined}
            aria-posinset={index + 1}
            aria-setsize={count}
            style={{ height: sizeOf(index) + 'px' }}
          >
            {p.renderItem(index)}
          </div>
        ))}
      </div>
    </div>
  )
}
export function Masonry(p: {
  items: Child[]
  columns?: number
  minWidth?: number
  gap?: number
  rowGap?: number
  label?: string
}) {
  return (
    <div
      role="list"
      class="bx-masonry"
      aria-label={p.label}
      style={{
        columnCount: String(Math.max(1, Math.trunc(p.columns ?? 3))),
        columnWidth: Math.max(1, p.minWidth ?? 140) + 'px',
        columnGap: Math.max(0, p.gap ?? 12) + 'px',
      }}
    >
      {p.items.map((item) => (
        <div role="listitem" style={{ paddingBottom: Math.max(0, p.rowGap ?? p.gap ?? 12) + 'px' }}>
          {item}
        </div>
      ))}
    </div>
  )
}
function encode(qrcode: typeof QRFactory, text: string, level: 'L' | 'M' | 'Q' | 'H') {
  if (!text || text.length > 2953) return
  try {
    const code = qrcode(0, level)
    const bytes = new TextEncoder().encode(text)
    code.addData(Array.from(bytes, (b) => String.fromCharCode(b)).join(''), 'Byte')
    code.make()
    const n = code.getModuleCount()
    let path = ''
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        if (!code.isDark(y, x)) continue
        let width = 1
        while (x + width < n && code.isDark(y, x + width)) width++
        path += 'M' + (x + 4) + ' ' + (y + 4) + 'h' + width + 'v1h-' + width + 'z'
        x += width - 1
      }
    return { path, view: '0 0 ' + (n + 8) + ' ' + (n + 8) }
  } catch {
    return
  }
}
export function QRCode(p: {
  value: string
  label?: string
  size?: number
  level?: 'L' | 'M' | 'Q' | 'H'
  color?: string
  background?: string
  bordered?: boolean
  status?: 'active' | 'loading' | 'expired' | 'scanned'
  onRefresh?: () => void
  downloadName?: string
  icon?: 'box' | 'star' | 'heart' | 'user'
}) {
  const settings = useConfig()
  const zh = derived(() => (settings.locale ?? document.documentElement.lang).startsWith('zh'))
  let factory: typeof QRFactory | undefined
  let unavailable = false
  import('qrcode-generator')
    .then((module) => {
      factory = module.default
    })
    .catch(() => {
      unavailable = true
    })
  const qr = derived(() => factory && encode(factory, p.value, p.icon ? 'H' : (p.level ?? 'M')))
  const active = derived(() => !p.status || p.status === 'active')
  const refs = {} as { svg: SVGSVGElement }
  function download() {
    if (!active || !qr || !refs.svg) return
    const svg = refs.svg.cloneNode(true) as SVGSVGElement
    const size = String(Math.max(48, p.size ?? 148))
    svg.setAttribute('width', size)
    svg.setAttribute('height', size)
    const url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }),
    )
    const a = document.createElement('a')
    a.download = (p.downloadName || 'qr').replace(/\.svg$/i, '') + '.svg'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <span class="bx-qr-wrap">
      <span
        class="bx-qr"
        data-bordered={p.bordered ? '' : undefined}
        style={{ width: Math.max(48, p.size ?? 148) + 'px' }}
      >
        {qr ? (
          <svg
            ref={(el) => {
              refs.svg = el
            }}
            viewBox={qr.view}
            aria-hidden={active ? undefined : true}
            role="img"
            aria-label={p.label ?? (zh ? '二维码' : 'QR code')}
            shape-rendering="crispEdges"
          >
            <rect width="100%" height="100%" fill={p.background ?? '#fff'} />
            <path fill={p.color ?? '#111827'} d={qr.path} />
            {p.icon && (
              <svg
                x="41%"
                y="41%"
                width="18%"
                height="18%"
                viewBox="0 0 30 30"
                shape-rendering="geometricPrecision"
              >
                <rect width="30" height="30" rx="5" fill={p.background ?? '#fff'} />
                <g
                  transform="translate(3 3)"
                  stroke={p.color ?? '#111827'}
                  stroke-width="2"
                  fill="none"
                >
                  <path d={qrPaths[p.icon]} />
                </g>
              </svg>
            )}
          </svg>
        ) : (
          <span role="status">
            {unavailable
              ? zh
                ? '加载失败'
                : 'Load failed'
              : !factory
                ? '…'
                : p.value
                  ? zh
                    ? '内容过长'
                    : 'Content too long'
                  : zh
                    ? '请输入内容'
                    : 'Enter content'}
          </span>
        )}
        {!active && (
          <span class="bx-qr-state" role="status">
            {p.status === 'loading' ? (
              <>
                <span class="bx-spinner" />
                {zh ? '加载中' : 'Loading'}
              </>
            ) : p.status === 'scanned' ? (
              <>
                <SuccessIcon />
                {zh ? '已扫码' : 'Scanned'}
              </>
            ) : (
              <>
                {zh ? '已过期' : 'Expired'}
                {p.onRefresh && (
                  <button
                    class="bx-btn bx-btn-text bx-sm"
                    type="button"
                    onClick={() => p.onRefresh?.()}
                  >
                    <ResetIcon size={14} />
                    {zh ? '刷新' : 'Refresh'}
                  </button>
                )}
              </>
            )}
          </span>
        )}
      </span>
      {p.downloadName && (
        <button
          type="button"
          class="bx-btn bx-btn-default bx-sm"
          onClick={download}
          disabled={!active || !qr}
        >
          <DownloadIcon size={15} />
          {zh ? '下载 SVG' : 'Download SVG'}
        </button>
      )}
    </span>
  )
}
