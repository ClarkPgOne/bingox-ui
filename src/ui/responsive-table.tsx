import { derived, effect, onCleanup, type Child } from 'bingox'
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
  let width = 0
  let narrow = false
  // Publish only layout changes. Re-rendering for each pixel would move focused cells.
  effect(() => {
    narrow = width > 0 && width <= (p.breakpoint ?? 620)
  })
  function measure(box: HTMLDivElement) {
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
