import { visibleRange } from './window'
import { Pagination } from './navigation'
import { useConfig } from './config'
import { derived, effect, onCleanup, type Child } from 'bingox'
import type { Content } from './basic'
import RightIcon from '@bingox/ui/icons/right'
import SortIcon from '@bingox/ui/icons/sort'
import CheckIcon from '@bingox/ui/icons/check'
import CloseIcon from '@bingox/ui/icons/close'
import DownIcon from '@bingox/ui/icons/down'
import EditIcon from '@bingox/ui/icons/edit'
import UpIcon from '@bingox/ui/icons/up'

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
          <CloseIcon size={13} />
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

import { useText } from './config'
import { Select } from './select'
import { Input } from './forms'
export interface TableColumn<T> {
  key: Extract<keyof T, string>
  title: string
  width?: number
  render?: (record: T) => Child
  sortable?: boolean
  sorter?: (a: T, b: T) => number
  filters?: string[]
  editable?: boolean
  validate?: (next: string, record: T) => string | undefined
}
export interface TableProps<T extends object = Record<string, unknown>> extends Omit<
  MatrixProps,
  'columns' | 'rows' | 'details' | 'onSort' | 'footer'
> {
  columns: (string | TableColumn<T>)[]
  rows?: Child[][]
  dataSource?: T[]
  page?: number
  onUpdatePage?: (page: number) => void
  rowKey?: (item: T) => string | number
  rowSelection?: boolean
  selectedKeys?: (string | number)[]
  onSelectionChange?: (keys: (string | number)[]) => void
  expandedRow?: (record: T) => Child
  childrenOf?: (record: T) => T[] | undefined
  summary?: (rows: T[]) => Child[]
  onEdit?: (record: T, key: string, value: string) => void
  columnSettings?: boolean
  storageKey?: string
}
export function Table<T extends object = Record<string, unknown>>(p: TableProps<T>) {
  if (p.dataSource !== undefined) return <Records options={p} />
  return <Matrix options={p as MatrixProps} />
}
interface MatrixProps {
  fixedRight?: number
  footer?: Child[]
  details?: (Child | undefined)[]
  groups?: { title: string; span: number }[]
  onSort?: (index: number, order: number) => void
  caption: string
  columns: string[]
  rows: Child[][]
  fixedColumns?: number
  hiddenColumns?: number[]
  widths?: number[]
  fitColumns?: boolean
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
function Matrix(props: { options: MatrixProps; sortedColumn?: number }) {
  const p = props.options
  let page = 1
  let total = 0
  let remote: Child[][] = []
  let pending = false
  let failed = false
  let retry = 0
  const size = derived(() => Math.max(1, Math.trunc(p.pageSize ?? 10)))
  const pages = derived(() => Math.max(1, Math.ceil(total / size)))
  const rows = derived(() => (p.requestPage ? remote : (p.rows ?? [])))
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
  const sized = derived(
    () => !!(p.resizable || p.widths || p.fixedRight || p.fixedColumns || p.virtual),
  )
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
  // CSS must fit the panel even before ResizeObserver runs. Keep sticky
  // columns in pixels and distribute only the remaining width proportionally.
  function pinned(index: number) {
    return index < (p.fixedColumns ?? 0) || index >= cols.length - (p.fixedRight ?? 0)
  }
  const reserved = derived(() =>
    p.fitColumns
      ? cols.reduce((sum, col, index) => sum + (pinned(index) ? widths[col.i] : 0), 0)
      : 0,
  )
  function columnSize(i: number) {
    const px = widths[i]
    if (!p.fitColumns || reserved === width || pinned(cols.findIndex((col) => col.i === i)))
      return px + 'px'
    // Mixed percent/pixel calculations on <col> are discarded by table layout.
    // Container units resolve to a length before the fixed-width algorithm runs.
    const ratio = px / (width - reserved)
    return 'calc((min(100cqi, ' + width + 'px) - ' + reserved + 'px) * ' + ratio + ')'
  }
  function position(i: number) {
    const index = cols.findIndex((col) => col.i === i)
    if (index >= (p.fixedColumns ?? 0)) return ''
    return cols.slice(0, index).reduce((sum, col) => sum + widths[col.i], 0) + 'px'
  }
  function right(i: number) {
    const idx = cols.findIndex((c) => c.i === i)
    if (idx < cols.length - (p.fixedRight ?? 0)) return ''
    return cols.slice(idx + 1).reduce((w, c) => w + widths[c.i], 0) + 'px'
  }
  function resize(i: number, w: number) {
    const next = widths.slice()
    next[i] = Math.max(68, Math.round(w))
    if (next[i] === widths[i]) return
    changed = next
    p.onWidthsChange?.(next)
  }
  const drag = { x: 0, width: 0 }
  let localColumn = -1
  const sortColumn = derived(() => props.sortedColumn ?? localColumn)
  let direction: 'ascending' | 'descending' = 'ascending'
  const settings = useConfig()
  const zh = derived(() => (settings.locale ?? document.documentElement.lang).startsWith('zh'))
  const collator = new Intl.Collator(document.documentElement.lang || undefined, {
    numeric: true,
    sensitivity: 'base',
  })
  function toggle(index: number) {
    const next = sortColumn !== index ? 1 : direction === 'ascending' ? -1 : 0
    if (props.sortedColumn === undefined) localColumn = next ? index : -1
    direction = next < 0 ? 'descending' : 'ascending'
    p.onSort?.(index, next)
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
    if (p.onSort) return rows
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
        data-fit={p.fitColumns ? '' : undefined}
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
          style={{ width: sized ? (p.fitColumns ? 'min(100%, ' + width + 'px)' : width + 'px') : '' }}
        >
          {sized && (
            <colgroup>
              {cols.map(({ i }) => (
                <col style={{ width: columnSize(i) }} />
              ))}
            </colgroup>
          )}
          <thead>
            {p.groups?.length && (
              <tr>
                {p.groups.map((g) => (
                  <th scope="colgroup" colspan={g.span}>
                    {g.title}
                  </th>
                ))}
              </tr>
            )}
            <tr>
              {cols.map(({ column, i }) => (
                <th
                  scope="col"
                  data-fixed={position(i) || right(i) ? '' : undefined}
                  style={{ right: right(i), left: position(i) }}
                  aria-sort={sortColumn === i ? direction : undefined}
                >
                  {p.sortable?.includes(i) ? (
                    <button type="button" disabled={busy || !rows.length} onClick={() => toggle(i)}>
                      {column}
                      {sortColumn !== i ? <SortIcon size={14} /> : direction === 'ascending' ? <UpIcon size={14} /> : <DownIcon size={14} />}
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
                  <>
                    <tr aria-rowindex={range.start + j + 2}>
                      {cols.map(({ i }) => (
                        <td
                          data-fixed={position(i) || right(i) ? '' : undefined}
                          style={{
                            right: right(i),
                            left: position(i),
                            height: p.virtual ? rowSize + 'px' : '',
                          }}
                        >
                          {p.virtual ? (
                            <div style={{ maxHeight: rowSize - 2 + 'px' }}>{row[i]}</div>
                          ) : (
                            row[i]
                          )}
                        </td>
                      ))}
                    </tr>
                    {p.details?.[range.start + j] != null && (
                      <tr class="bx-detail-row">
                        <td colspan={cols.length}>{p.details[range.start + j]}</td>
                      </tr>
                    )}
                  </>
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
          {p.footer && (
            <tfoot>
              <tr>
                {cols.map(({ i }) => (
                  <td>{p.footer?.[i]}</td>
                ))}
              </tr>
            </tfoot>
          )}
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

function Records<T extends object>(props: { options: TableProps<T> }) {
  const p = props.options
  const t = useText()
  type Key = string | number
  type Row = { item: T; id: Key; level: number }
  let selection: Key[] = []
  let expanded: Key[] = []
  let page = 1
  let sort = ''
  let order = 0
  let filters: Record<string, string> = {}
  let hidden: string[] = []
  let position: string[] = []
  const columns = derived(() =>
    p.columns.map((c) =>
      typeof c === 'string'
        ? ({ key: c as Extract<keyof T, string>, title: c } as TableColumn<T>)
        : c,
    ),
  )
  const ids = new Map<T, Key>()
  function key(item: T) {
    if (p.rowKey) return p.rowKey(item)
    if (!ids.has(item)) ids.set(item, ids.size)
    return ids.get(item)!
  }
  const selected = derived(() => p.selectedKeys ?? selection)
  const pref = p.storageKey ? 'bx-table:' + p.storageKey : ''
  if (pref) {
    try {
      const config = JSON.parse(localStorage.getItem(pref) ?? 'null')
      if (Array.isArray(config?.hidden) && Array.isArray(config?.position)) {
        hidden = config.hidden
        position = config.position
      }
    } catch {}
  }
  const sequence = derived(() =>
    [...new Set([...position, ...columns.map((c) => c.key)])]
      .map((k) => columns.find((c) => c.key === k))
      .filter((v): v is TableColumn<T> => !!v),
  )
  const visible = derived(() => sequence.filter((c) => !hidden.includes(c.key)))
  const fields = derived(() => (visible.length ? visible : sequence.slice(0, 1)))
  function save() {
    if (!pref) return
    try {
      localStorage.setItem(pref, JSON.stringify({ position, hidden }))
    } catch {}
  }
  function move(i: number, d: number) {
    const keys = sequence.map((c) => c.key)
    const item = keys.splice(i, 1)[0]
    keys.splice(i + d, 0, item)
    position = keys
    save()
  }
  function toggleChoice(id: Key, input: HTMLInputElement) {
    if (input.checked === selected.includes(id)) return
    const next = selected.includes(id) ? selected.filter((v) => v !== id) : [...selected, id]
    if (p.selectedKeys === undefined) selection = next
    try {
      p.onSelectionChange?.(next)
    } finally {
      // Native checkboxes toggle before input. A refused edit does not schedule a render.
      input.checked = selected.includes(id)
    }
  }
  function ordered(list: T[]) {
    const rows = list.filter((item) =>
      columns.every((c) => !filters[c.key] || String(item[c.key]) === filters[c.key]),
    )
    const c = columns.find((c) => c.key === sort)
    if (c && order)
      rows.sort(
        (a, b) =>
          order *
          (c.sorter
            ? c.sorter(a, b)
            : String(a[c.key]).localeCompare(String(b[c.key]), undefined, { numeric: true })),
      )
    return rows
  }
  const filtered = derived(() => ordered(p.dataSource ?? []))
  const length = derived(() => Math.max(1, Math.floor(p.pageSize ?? (filtered.length || 1))))
  const total = derived(() => Math.max(1, Math.ceil(filtered.length / length)))
  const current = derived(() => {
    const requested = p.page ?? page
    return Number.isFinite(requested) ? Math.max(1, Math.min(Math.trunc(requested), total)) : 1
  })
  function changePage(next: number) {
    if (next === (p.page ?? page)) return
    if (p.page === undefined) page = next
    p.onUpdatePage?.(next)
  }
  const rows = derived(() => {
    const out: Row[] = []
    function add(items: T[], level: number) {
      for (const item of items) {
        const id = key(item)
        out.push({ item, id, level })
        if (p.childrenOf && expanded.includes(id)) add(ordered(p.childrenOf(item) ?? []), level + 1)
      }
    }
    add(filtered.slice((current - 1) * length, current * length), 0)
    return out
  })
  const offset = derived(() => (p.rowSelection ? 1 : 0))
  const headings = derived(() => [
    ...(p.rowSelection ? [t('选择', 'Select')] : []),
    ...fields.map((c) => c.title),
  ])
  // The sort belongs to the record field, even when columns move or are hidden.
  const sortedColumn = derived(() => {
    if (!order) return -1
    const index = fields.findIndex((c) => c.key === sort)
    return index < 0 ? -1 : index + offset
  })
  const sortable = derived(() =>
    fields.flatMap((c, i) => (c.sortable || c.sorter ? [i + offset] : [])),
  )
  function cell(row: Row, c: TableColumn<T>) {
    const value = String(row.item[c.key] ?? '')
    if (!c.editable) return c.render ? c.render(row.item) : value
    return (
      <EditCell
        label={c.title}
        value={value}
        check={(v) => c.validate?.(v, row.item)}
        save={(v) => p.onEdit?.(row.item, c.key, v)}
      />
    )
  }
  function cells(row: Row) {
    const { id, item, level } = row
    const controls = p.rowSelection
      ? [
          <input
            type="checkbox"
            checked={selected.includes(id)}
            aria-label={t('选择行 ', 'Select row ') + id}
            onInput={(e) => toggleChoice(id, e.currentTarget)}
            onChange={(e) => toggleChoice(id, e.currentTarget)}
          />,
        ]
      : []
    return [
      ...controls,
      ...fields.map((c, i) => {
        if (i || (!p.expandedRow && !p.childrenOf)) return cell(row, c)
        const canExpand = p.expandedRow || p.childrenOf?.(item)?.length
        return (
          <span class="bx-cell-tree" style={{ paddingInlineStart: level * 16 + 'px' }}>
            {!!canExpand && (
              <button
                type="button"
                aria-label={t('展开或折叠 ', 'Toggle row ') + id}
                aria-expanded={expanded.includes(id)}
                onClick={() => {
                  expanded = expanded.includes(id)
                    ? expanded.filter((k) => k !== id)
                    : [...expanded, id]
                }}
              >
                {expanded.includes(id) ? <DownIcon size={14} /> : <RightIcon size={14} />}
              </button>
            )}
            {cell(row, c)}
          </span>
        )
      }),
    ]
  }
  const data = derived(() => rows.map(cells))
  const details = derived(() =>
    p.expandedRow
      ? rows.map((row) => (expanded.includes(row.id) ? p.expandedRow?.(row.item) : undefined))
      : undefined,
  )
  const footer = derived(() => {
    if (!p.summary) return
    const values = p.summary(filtered)
    return [...(p.rowSelection ? [''] : []), ...fields.map((c) => values[columns.indexOf(c)])]
  })
  const options: MatrixProps = {
    get caption() {
      return p.caption
    },
    get rows() {
      return data
    },
    get columns() {
      return headings
    },
    get fixedColumns() {
      return p.fixedColumns
    },
    get fixedRight() {
      return p.fixedRight
    },
    get groups() {
      return p.groups
    },
    get footer() {
      return footer
    },
    get details() {
      return details
    },
    get fitColumns() {
      return p.fitColumns
    },
    get widths() {
      return fields.some((c) => c.width)
        ? [...(p.rowSelection ? [68] : []), ...fields.map((c) => c.width ?? 145)]
        : p.widths
    },
    get resizable() {
      return p.resizable
    },
    get onWidthsChange() {
      return p.onWidthsChange
    },
    get virtual() {
      return !p.expandedRow && p.virtual
    },
    get height() {
      return p.height
    },
    get rowHeight() {
      return p.rowHeight
    },
    get bordered() {
      return p.bordered
    },
    get compact() {
      return p.compact
    },
    get striped() {
      return p.striped
    },
    get sticky() {
      return p.sticky
    },
    get loading() {
      return p.loading
    },
    get loadingText() {
      return p.loadingText
    },
    get emptyText() {
      return p.emptyText
    },
    get sortable() {
      return sortable
    },
    onSort(index, direction) {
      sort = fields[index - offset].key
      order = direction
      changePage(1)
    },
  }
  return (
    <div class="bx-records">
      {columns
        .filter((c) => c.filters?.length)
        .map((c) => (
          <Select
            size="sm"
            label={c.title}
            options={[
              { label: c.title + ' · ' + t('全部', 'All'), value: '' },
              ...c.filters!.map((value) => ({ value, label: value })),
            ]}
            value={filters[c.key] ?? ''}
            onUpdateValue={(v) => {
              filters = { ...filters, [c.key]: v }
              changePage(1)
            }}
          />
        ))}
      {p.columnSettings && (
        <details>
          <summary>{t('列设置', 'Columns')}</summary>
          {sequence.map((c, i) => (
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={fields.includes(c)}
                  disabled={fields.length === 1 && fields.includes(c)}
                  onChange={() => {
                    hidden = hidden.includes(c.key)
                      ? hidden.filter((k) => k !== c.key)
                      : [...hidden, c.key]
                    save()
                  }}
                />
                {c.title}
              </label>
              <button
                type="button"
                disabled={!i}
                aria-label={t('前移 ', 'Move earlier ') + c.title}
                onClick={() => move(i, -1)}
              >
                <UpIcon size={14} />
              </button>
              <button
                type="button"
                disabled={i === sequence.length - 1}
                aria-label={t('后移 ', 'Move later ') + c.title}
                onClick={() => move(i, 1)}
              >
                <DownIcon size={14} />
              </button>
            </div>
          ))}
        </details>
      )}
      <Matrix options={options} sortedColumn={sortedColumn} />
      {!!p.pageSize && (
        <Pagination
          pages={total}
          value={current}
          onUpdateValue={changePage}
          size="sm"
          hideOnSinglePage
        />
      )}
    </div>
  )
}
function EditCell(p: {
  label: string
  value: string
  check: (v: string) => string | undefined
  save: (v: string) => void
}) {
  let editing = false
  let draft = ''
  let error = ''
  function save() {
    error = p.check(draft) ?? ''
    if (error) return
    editing = false
    p.save(draft)
  }
  return <>{editing ? (
    <span
      class="bx-cell-edit"
      onKeyDown={(e) => {
        if (e.isComposing) return
        if (e.key === 'Enter') {
          e.preventDefault()
          save()
        }
        if (e.key === 'Escape') {
          editing = false
        }
      }}
    >
      <Input size="sm" label={p.label} bind:value={draft} />
      <button type="button" aria-label="OK" onClick={save}>
        <CheckIcon size={15} />
      </button>
      <button type="button" aria-label="Cancel" onClick={() => (editing = false)}>
        <CloseIcon size={15} />
      </button>
      {error && <small role="alert">{error}</small>}
    </span>
  ) : (
    <button
      class="bx-cell-edit"
      type="button"
      onClick={() => {
        draft = p.value
        error = ''
        editing = true
      }}
    >
      {p.value}
      <EditIcon size={14} />
    </button>
  )}</>
}
