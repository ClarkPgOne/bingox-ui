import { derived, effect, nextTick, onCleanup, type Child } from 'bingox'
import { Table } from './data'
import { Descriptions } from './display'

export type ResponsiveColumn =
  | string
  | {
      title: string
      key?: string
      /** Pixel widths include the cell padding. Other columns share spare space. */
      minWidth?: number
      width?: number
      fixed?: 'right'
    }

function pixels(value: number | undefined) {
  return value && Number.isFinite(value) ? Math.max(68, Math.ceil(value)) : 0
}

/** Adapt a matrix of already paginated rows to the available panel width.
 * Keep sorting and paging outside this view so both layouts use the same rows.
 */
export function ResponsiveTable(p: {
  caption: string
  columns: ResponsiveColumn[]
  responsive?: 'auto' | 'breakpoint'
  fixedRight?: number
  rows: Child[][]
  hiddenColumns?: number[]
  breakpoint?: number
  cardColumns?: 1 | 2
  compact?: boolean
  bordered?: boolean
  loading?: boolean
  emptyText?: string
}) {
  const refs = {} as { box?: HTMLDivElement }
  let width = 0
  let narrow = false
  let font = '13px sans-serif'
  const rows = derived(() => p.rows)
  const automatic = derived(() =>
    p.responsive
      ? p.responsive === 'auto'
      : p.breakpoint == null && p.columns.some((c) => typeof c !== 'string'),
  )
  const definitions = derived(() =>
    p.columns.map((column) => (typeof column === 'string' ? { title: column } : column)),
  )
  const columns = derived(() => {
    const visible = definitions
      .map(({ title }, index) => ({ label: title, index }))
      .filter(({ index }) => !p.hiddenColumns?.includes(index))
    return visible.length ? visible : [{ label: definitions[0]?.title ?? '', index: 0 }]
  })
  const fixedRight = derived(() => {
    if (p.fixedRight != null) return p.fixedRight
    let count = 0
    for (const col of [...columns].reverse()) {
      if (definitions[col.index]?.fixed !== 'right') break
      count++
    }
    return count
  })
  // Measure text independently of the current layout so entering card mode
  // cannot feed back into the threshold. Never clone/mount interactive cells.
  const layout = derived(() => {
    if (!automatic && !definitions.some((c) => c.width || c.minWidth || c.fixed)) return
    const ctx = document.createElement('canvas').getContext('2d')
    if (ctx) ctx.font = font
    const measure = (s: string) => Math.ceil(ctx?.measureText(s).width ?? s.length * 8)
    const padding = p.compact ? 20 : 28
    const sizes = definitions.map((c, index) => {
      const min = pixels(c.minWidth)
      if (c.width) return Math.max(min, pixels(c.width))
      // Author-sized columns can wrap a translated heading at word boundaries.
      const header = min ? Math.max(...c.title.split(/\s+/).map(measure)) : measure(c.title)
      let needed = Math.min(196, header + padding + 4)
      if (!min) {
        for (const row of rows.slice(0, 30)) {
          const cell = row[index]
          if (typeof cell === 'string' || typeof cell === 'number')
            needed = Math.max(needed, Math.min(180, measure(String(cell).slice(0, 64)) + padding))
        }
      }
      return Math.max(min, needed, 72)
    })
    const total = columns.reduce((sum, col) => sum + sizes[col.index], 0)
    const flexible = columns.filter(({ index }) => !definitions[index]?.width)
    return { sizes, total, flexible }
  })
  const widths = derived(() => {
    if (!layout) return
    const { sizes, total, flexible } = layout
    const result = sizes.slice()
    const extra = Math.max(0, Math.floor(width) - total)
    flexible.forEach(({ index }, i) => {
      result[index] += Math.floor(extra / flexible.length) + (i < extra % flexible.length ? 1 : 0)
    })
    return result
  })
  // Publish only layout changes. Re-rendering for each pixel would move focused cells.
  effect(() => {
    const next =
      width > 0 &&
      (automatic && layout
        ? width < Math.max(layout.total, p.breakpoint ?? 0)
        : width <= (p.breakpoint ?? 620))
    const box = refs.box
    const active = box?.ownerDocument.activeElement
    // The same cell moves between two DOM parents. Browsers drop focus when
    // detaching it. Keep it only if the user hasn't focused something else.
    if (next !== narrow && box && active instanceof HTMLElement && box.contains(active)) {
      const field =
        active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement ? active : null
      const start = field?.selectionStart
      const end = field?.selectionEnd
      const direction = field?.selectionDirection
      nextTick().then(() => {
        const doc = box.ownerDocument
        if (!box.isConnected || !box.contains(active) || doc.activeElement !== doc.body) return
        active.focus({ preventScroll: true })
        if (
          field &&
          doc.activeElement === field &&
          start != null &&
          end != null &&
          field.selectionStart != null
        )
          field.setSelectionRange(start, end, direction ?? undefined)
      })
    }
    narrow = next
  })
  function measure(box: HTMLDivElement) {
    refs.box = box
    // Swapping the table for cards changes its own height. Commit after the
    // observer delivery to avoid a second resize notification in the same frame.
    let frame = 0
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width
      if (automatic) font = '550 13px ' + getComputedStyle(box).fontFamily
      cancelAnimationFrame(frame)
      if (next > 0 && next !== width) frame = requestAnimationFrame(() => (width = next))
    })
    observer.observe(box)
    onCleanup(() => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    })
  }
  const cards = derived(() => narrow && !p.loading && rows.length > 0)
  return (
    <div class="bx-responsive-table" data-columns={layout ? '' : undefined} ref={measure}>
      {cards ? (
        <div
          class="bx-table-cards"
          role="group"
          aria-label={p.caption}
          data-compact={p.compact ? '' : undefined}
        >
          {rows.map((row) => (
            <Descriptions
              vertical
              bordered={p.bordered}
              columns={p.cardColumns ?? 2}
              items={columns.map(({ label, index }) => ({ label, value: row[index] }))}
            />
          ))}
        </div>
      ) : (
        <Table
          caption={p.caption}
          columns={definitions.map((c) => c.title)}
          widths={widths}
          fixedRight={fixedRight}
          rows={rows}
          hiddenColumns={p.hiddenColumns}
          compact={p.compact}
          bordered={p.bordered}
          loading={p.loading}
          emptyText={p.emptyText}
        />
      )}
    </div>
  )
}
