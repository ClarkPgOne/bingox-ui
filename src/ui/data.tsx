import { visibleRange } from './window'
import { Pagination } from './navigation'
import { useConfig } from './config'
import { derived, effect, onCleanup, type Child } from 'bingox'
import type { Content } from './basic'
import { Icon } from './icon'

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'info'
export function Tag(
  p: Content & {
    tone?: Tone
    dot?: boolean
    variant?: 'soft' | 'solid' | 'outline' | 'plain'
    onClose?: () => void
    onSelect?: () => void
    selected?: boolean
    closeLabel?: string
  },
) {
  return (
    <span
      data-variant={p.variant}
      data-selected={p.selected}
      class={'bx-tag bx-tone-' + (p.tone ?? 'primary')}
    >
      {p.dot && <i />}
      {p.onSelect ? (
        <button type="button" aria-pressed={!!p.selected} onClick={p.onSelect}>
          {p.children}
        </button>
      ) : (
        p.children
      )}
      {p.onClose && (
        <button type="button" aria-label={p.closeLabel ?? 'Close'} onClick={p.onClose}>
          <Icon name="close" size={13} />
        </button>
      )}
    </span>
  )
}

export function Avatar(p: {
  name: string
  src?: string
  size?: number
  tone?: Tone
  shape?: 'circle' | 'square'
}) {
  let failed = false
  effect(() => {
    void p.src
    failed = false
  })
  return (
    <span
      class={'bx-avatar bx-tone-' + (p.tone ?? 'primary')}
      role="img"
      data-shape={p.shape}
      aria-label={p.name}
      style={{
        width: (p.size ?? 40) + 'px',
        height: (p.size ?? 40) + 'px',
        fontSize: Math.max(10, (p.size ?? 40) * 0.37) + 'px',
      }}
    >
      {p.src && !failed ? (
        <img
          src={p.src}
          alt=""
          onError={() => {
            failed = true
          }}
        />
      ) : /^\+\d+$/.test(p.name) ? (
        p.name
      ) : (
        Array.from(p.name).slice(0, 2).join('').toUpperCase()
      )}
    </span>
  )
}

export function Badge(
  p: Content & { count?: number; max?: number; label?: string; showZero?: boolean; tone?: Tone },
) {
  return (
    <span class="bx-badge">
      {p.children}
      {(p.showZero || p.count !== 0) && (
        <sup
          style={{
            backgroundColor: p.tone
              ? 'var(--bx-' + (p.tone === 'neutral' ? 'muted' : p.tone) + ')'
              : '',
            color: p.tone ? 'var(--bx-bg)' : '',
          }}
          aria-label={p.label}
          class={p.count === undefined ? 'bx-pin' : ''}
        >
          {p.count !== undefined && (p.count > (p.max ?? 99) ? (p.max ?? 99) + '+' : p.count)}
        </sup>
      )}
    </span>
  )
}

export function Card(
  p: Content & {
    title?: string
    footer?: Child
    cover?: Child
    variant?: 'default' | 'flat' | 'raised' | 'ghost'
    hoverable?: boolean
    loading?: boolean
  },
) {
  return (
    <article
      class="bx-card"
      data-variant={p.variant}
      data-hover={p.hoverable ? '' : undefined}
      aria-busy={!!p.loading}
    >
      {p.cover != null && <div class="bx-cover">{p.cover}</div>}
      {p.title && <strong>{p.title}</strong>}
      <div>{p.loading ? <span class="bx-spinner" role="status" /> : p.children}</div>
      {p.footer != null && <footer>{p.footer}</footer>}
    </article>
  )
}

export interface TableProps {
  caption: string
  columns: string[]
  rows: Child[][]
  fixedColumns?: number
  hiddenColumns?: number[]
  widths?: number[]
  resizable?: boolean
  onWidthsChange?: (widths: number[]) => void
  virtual?: boolean
  rowHeight?: number
  height?: number
  pageSize?: number
  requestPage?: (
    page: number,
    size: number,
    signal: AbortSignal,
  ) => Promise<{ rows: Child[][]; total: number }>
  striped?: boolean
  bordered?: boolean
  compact?: boolean
  sticky?: boolean
  sortable?: number[]
  sortValue?: (row: Child[], column: number) => number | string
  loading?: boolean
  loadingText?: string
  emptyText?: string
}
export function Table(p: TableProps) {
  let page = 1
  let total = 0
  let remote: Child[][] = []
  let pending = false
  let failed = false
  let retry = 0
  const size = derived(() => Math.max(1, Math.trunc(p.pageSize ?? 10)))
  const pages = derived(() => Math.max(1, Math.ceil(total / size)))
  const rows = derived(() => (p.requestPage ? remote : p.rows))
  const busy = derived(() => p.loading || pending)
  effect(() => {
    const request = p.requestPage
    if (!request) {
      pending = false
      failed = false
      return
    }
    const signal = new AbortController()
    const current = page,
      limit = size
    void retry
    pending = true
    failed = false
    async function load() {
      try {
        const data = await request!(current, limit, signal.signal)
        if (signal.signal.aborted) return
        total = data.total
        if (current > Math.max(1, Math.ceil(data.total / limit)))
          page = Math.max(1, Math.ceil(data.total / limit))
        else remote = data.rows
      } catch {
        if (!signal.signal.aborted) failed = true
      } finally {
        if (!signal.signal.aborted) pending = false
      }
    }
    void load()
    onCleanup(() => signal.abort())
  })
  let top = 0
  let changed: number[] = []
  const sized = derived(() => !!(p.resizable || p.widths || p.fixedColumns || p.virtual))
  const widths = derived(() =>
    p.columns.map((_, i) => Math.max(68, changed[i] ?? p.widths?.[i] ?? 145)),
  )
  const visible = derived(() =>
    p.columns.map((column, i) => ({ column, i })).filter(({ i }) => !p.hiddenColumns?.includes(i)),
  )
  const cols = derived(() => (visible.length ? visible : [{ column: p.columns[0] ?? '', i: 0 }]))
  const width = derived(() => cols.reduce((sum, c) => sum + widths[c.i], 0))
  const height = derived(() => Math.max(80, p.height ?? 240))
  const rowSize = derived(() => Math.max(28, p.rowHeight ?? 40))
  function position(i: number) {
    const index = cols.findIndex((col) => col.i === i)
    if (index >= (p.fixedColumns ?? 0)) return ''
    return cols.slice(0, index).reduce((sum, col) => sum + widths[col.i], 0) + 'px'
  }
  function resize(i: number, w: number) {
    const next = widths.slice()
    next[i] = Math.max(68, Math.round(w))
    changed = next
    p.onWidthsChange?.(next)
  }
  const drag = { x: 0, width: 0 }
  let sortColumn = -1
  let direction: 'ascending' | 'descending' = 'ascending'
  const settings = useConfig()
  const zh = derived(() => (settings.locale ?? document.documentElement.lang).startsWith('zh'))
  const collator = new Intl.Collator(document.documentElement.lang || undefined, {
    numeric: true,
    sensitivity: 'base',
  })
  function toggle(index: number) {
    if (sortColumn !== index) {
      sortColumn = index
      direction = 'ascending'
    } else if (direction === 'ascending') direction = 'descending'
    else sortColumn = -1
  }
  function key(row: Child[], i: number) {
    if (p.sortValue) return p.sortValue(row, i)
    const value = row[i]
    return value instanceof Node
      ? (value.textContent ?? '')
      : typeof value === 'number'
        ? value
        : String(value ?? '')
  }
  const ordered = derived(() => {
    const column = sortColumn
    if (column < 0 || !p.sortable?.includes(column)) return rows
    const sign = direction === 'ascending' ? 1 : -1
    return [...rows].sort((a, b) => {
      const x = key(a, column),
        y = key(b, column)
      return (
        sign *
        (typeof x === 'number' && typeof y === 'number'
          ? x - y
          : collator.compare(String(x), String(y)))
      )
    })
  })
  const range = derived(() =>
    p.virtual
      ? visibleRange(ordered.length, top, height, rowSize)
      : { start: 0, end: ordered.length },
  )
  return (
    <>
      <div
        class="bx-table"
        onScroll={(e: Event) => {
          if (p.virtual) top = (e.currentTarget as HTMLElement).scrollTop
        }}
        style={{ maxHeight: p.height || p.virtual ? height + 'px' : '' }}
        data-virtual={p.virtual ? '' : undefined}
        data-sized={sized ? '' : undefined}
        data-striped={p.striped ? '' : undefined}
        data-bordered={p.bordered ? '' : undefined}
        data-compact={p.compact ? '' : undefined}
        data-sticky={p.sticky || p.virtual ? '' : undefined}
      >
        <table
          aria-label={p.caption}
          aria-busy={!!busy}
          aria-rowcount={ordered.length + 1}
          style={{ width: sized ? width + 'px' : '' }}
        >
          {sized && (
            <colgroup>
              {cols.map(({ i }) => (
                <col style={{ width: widths[i] + 'px' }} />
              ))}
            </colgroup>
          )}
          <thead>
            <tr>
              {cols.map(({ column, i }) => (
                <th
                  scope="col"
                  data-fixed={position(i) ? '' : undefined}
                  style={{ left: position(i) }}
                  aria-sort={sortColumn === i ? direction : undefined}
                >
                  {p.sortable?.includes(i) ? (
                    <button type="button" disabled={busy || !rows.length} onClick={() => toggle(i)}>
                      {column}
                      <Icon
                        size={14}
                        name={sortColumn !== i ? 'sort' : direction === 'ascending' ? 'up' : 'down'}
                      />
                    </button>
                  ) : (
                    column
                  )}
                  {p.resizable && (
                    <span
                      class="bx-grip"
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={column}
                      tabindex="0"
                      aria-valuenow={widths[i]}
                      aria-valuemin={68}
                      onPointerDown={(e) => {
                        drag.x = e.clientX
                        drag.width = widths[i]
                        e.currentTarget.setPointerCapture(e.pointerId)
                      }}
                      onPointerMove={(e: PointerEvent) => {
                        if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId))
                          resize(i, drag.width + e.clientX - drag.x)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                          e.preventDefault()
                          resize(i, widths[i] + (e.key === 'ArrowRight' ? 8 : -8))
                        }
                      }}
                    />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {busy || failed || !ordered.length ? (
              <tr>
                <td class="bx-table-state" colspan={cols.length}>
                  <span role="status">
                    {failed ? (
                      <button type="button" onClick={() => retry++}>
                        {zh ? '加载失败，重试' : 'Load failed. Retry'}
                      </button>
                    ) : busy ? (
                      (p.loadingText ?? (zh ? '正在加载' : 'Loading'))
                    ) : (
                      (p.emptyText ?? (zh ? '暂无数据' : 'No data'))
                    )}
                  </span>
                </td>
              </tr>
            ) : (
              <>
                {range.start > 0 && (
                  <tr aria-hidden="true">
                    <td
                      class="bx-spacer"
                      colspan={cols.length}
                      style={{ height: range.start * rowSize + 'px' }}
                    />
                  </tr>
                )}
                {ordered.slice(range.start, range.end).map((row, j) => (
                  <tr aria-rowindex={range.start + j + 2}>
                    {cols.map(({ i }) => (
                      <td
                        data-fixed={position(i) ? '' : undefined}
                        style={{ left: position(i), height: p.virtual ? rowSize + 'px' : '' }}
                      >
                        {p.virtual ? (
                          <div style={{ maxHeight: rowSize - 2 + 'px' }}>{row[i]}</div>
                        ) : (
                          row[i]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {range.end < ordered.length && (
                  <tr aria-hidden="true">
                    <td
                      class="bx-spacer"
                      colspan={cols.length}
                      style={{ height: (ordered.length - range.end) * rowSize + 'px' }}
                    />
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>
      {p.requestPage && (
        <Pagination
          pages={pages}
          value={page}
          onUpdateValue={(v) => {
            page = v
          }}
          disabled={busy}
          size="sm"
        />
      )}
    </>
  )
}
