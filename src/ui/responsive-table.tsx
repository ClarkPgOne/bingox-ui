import { derived, effect, nextTick, onCleanup, type Child } from 'bingox'
import { Table } from './data'
import { Descriptions } from './display'

/** Adapt a matrix of already paginated rows to the available panel width.
 * Keep sorting and paging outside this view so both layouts use the same rows.
 */
export function ResponsiveTable(p: {
  caption: string
  columns: string[]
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
  // Publish only layout changes. Re-rendering for each pixel would move focused cells.
  effect(() => {
    const next = width > 0 && width <= (p.breakpoint ?? 620)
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
      cancelAnimationFrame(frame)
      if (next > 0 && next !== width) frame = requestAnimationFrame(() => (width = next))
    })
    observer.observe(box)
    onCleanup(() => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    })
  }
  // A row getter may create live controls. Share those instances between layouts.
  const rows = derived(() => p.rows)
  const cards = derived(() => narrow && !p.loading && rows.length > 0)
  const columns = derived(() => {
    const visible = p.columns
      .map((label, index) => ({ label, index }))
      .filter(({ index }) => !p.hiddenColumns?.includes(index))
    return visible.length ? visible : [{ label: p.columns[0] ?? '', index: 0 }]
  })
  return (
    <div class="bx-responsive-table" ref={measure}>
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
          columns={p.columns}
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
