import { derived, effect, nextTick, onCleanup, type Child } from 'bingox'
import { useConfig } from './config'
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
      /** Lower priorities collapse first. Unmarked and fixed columns stay visible. */
      priority?: number
      actions?: boolean
      hideInCards?: boolean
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
  sticky?: boolean
  onLayoutChange?: (mode: 'table' | 'compact' | 'cards', hidden: number[]) => void
  rows: Child[][]
  hiddenColumns?: number[]
  breakpoint?: number
  cardColumns?: 1 | 2
  compact?: boolean
  bordered?: boolean
  loading?: boolean
  emptyText?: string
}) {
  const refs = {} as { box?: HTMLDivElement; last?: string }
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
  const config = useConfig()
  let revision = 0
  // Measure without mounting, cloning, or moving any interactive cells.
  const layout = derived(() => {
    void revision
    void config.locale
    if (!automatic && !definitions.some((c) => c.width || c.minWidth || c.fixed)) return
    const ctx = document.createElement('canvas').getContext('2d')
    if (ctx) ctx.font = font
    const measure = (s: string) => Math.ceil(ctx?.measureText(s).width ?? s.length * 8)
    const sample = rows.slice(0, 30)
    const actionMinimums: number[] = []
    const tagWidths: number[] = []
    const sizes = definitions.map((c, index) => {
      const min = pixels(c.minWidth)
      if (c.width) return Math.max(min, pixels(c.width))
      const header = min ? Math.max(...c.title.split(/\s+/).map(measure)) : measure(c.title)
      let content = Math.min(168, header + 4)
      for (const row of sample) {
        const cell = row[index]
        if (cell instanceof Element && !c.actions) {
          // Status text can become wider when the locale changes. Only size a
          // lone tag, not the entire contents of a custom or multi-tag cell.
          const tag = cell.matches('.bx-tag') ? cell : cell.firstElementChild
          if (tag?.matches('.bx-tag') && !tag.nextElementSibling) {
            const label = Math.min(156, measure(tag.textContent?.trim() ?? ''))
            tagWidths[index] = Math.max(tagWidths[index] ?? 0, label)
          }
        }
        if (!min || c.actions) {
          if (typeof cell === 'string' || typeof cell === 'number') {
            content = Math.max(content, Math.min(152, measure(String(cell).slice(0, 64))))
          } else if (cell instanceof Element && (c.actions || c.fixed === 'right')) {
            const actions = cell.matches('button,a')
              ? [cell]
              : Array.from(cell.querySelectorAll('button,a'))
            const buttons = actions.map((item) =>
              Math.max(28, measure(item.textContent?.trim() ?? '') + 12),
            )
            const size = buttons.reduce((total, value) => total + value, 0)
            if (c.actions && buttons.length > 1) {
              actionMinimums[index] = Math.max(actionMinimums[index] ?? 0, ...buttons)
            }
            content = Math.max(content, Math.min(240, size))
          }
        }
      }
      // Allow for the indicator, gap and padding of both the tag and the cell.
      const tag = tagWidths[index]
      return Math.max(
        min,
        content + (p.compact ? 14 : 28),
        tag ? tag + (p.compact ? 27 : 66) : 0,
        p.compact ? 68 : 72,
      )
    })
    return { sizes, actionMinimums, tagWidths }
  })
  const plan = derived(() => {
    const hidden = [...(p.hiddenColumns ?? [])]
    const sizes = layout?.sizes.slice()
    const table = { sizes, hidden, compact: !!p.compact, card: false }
    if (!width) return table
    const cards = { ...table, card: true }
    if (!automatic || !sizes) return width <= (p.breakpoint ?? 620) ? cards : table
    if (width < (p.breakpoint ?? 0)) return cards
    let total = columns.reduce((n, c) => n + (sizes[c.index] ?? 0), 0)
    if (total <= width) return table
    table.compact = true
    // Explicit widths and minimums remain binding, even at compact density.
    for (const { index } of columns) {
      const col = definitions[index]
      if (!col || col.width) continue
      // Button groups can wrap at their explicit minimum. Reserve enough room
      // for the widest individual button before collapsing other columns.
      const button = layout?.actionMinimums[index]
      const tag = layout?.tagWidths[index]
      const minimum = Math.max(
        68,
        pixels(col.minWidth),
        button ? button + 14 : 0,
        tag ? tag + 27 : 0,
      )
      const reduction = tag || (button && col.minWidth) ? sizes[index] : p.compact ? 0 : 14
      const saved = Math.min(reduction, Math.max(0, sizes[index] - minimum))
      sizes[index] -= saved
      total -= saved
    }
    const optional = columns
      .filter(({ index }, i) => {
        const col = definitions[index]
        return col?.priority != null && !col.fixed && i < columns.length - (p.fixedRight ?? 0)
      })
      .sort((a, b) => definitions[a.index].priority! - definitions[b.index].priority!)
    let count = columns.length
    for (const col of optional) {
      if (total <= width || count <= 1) break
      total -= sizes[col.index]
      hidden.push(col.index)
      count--
    }
    // Cards include columns dropped for space. Respect the user's own choices.
    return total <= width ? table : { ...cards, hidden: [...(p.hiddenColumns ?? [])] }
  })
  let hidden = p.hiddenColumns ?? []
  const visible = derived(() => columns.filter((c) => !hidden.includes(c.index)))
  const cardFields = derived(() => {
    const fields = columns.filter(({ index }) => !definitions[index]?.hideInCards)
    return fields.length ? fields : columns
  })
  const fixedRight = derived(() => {
    if (p.fixedRight != null) return p.fixedRight
    let count = 0
    for (const col of [...visible].reverse()) {
      if (definitions[col.index]?.fixed !== 'right') break
      count++
    }
    return count
  })
  const widths = derived(() => {
    if (!plan.sizes) return
    const result = plan.sizes.slice()
    const total = visible.reduce((sum, c) => sum + result[c.index], 0)
    const flexible = visible.filter((c) => !definitions[c.index]?.width)
    const extra = Math.max(0, Math.floor(width) - total)
    flexible.forEach(({ index }, i) => {
      result[index] += Math.floor(extra / flexible.length) + (i < extra % flexible.length ? 1 : 0)
    })
    return result
  })
  const density = derived(() => (plan.card ? 'cards' : plan.compact ? 'compact' : 'table'))
  // Keep the array identity stable through pixel-only resizes.
  const hiddenKey = derived(() => plan.hidden.join(','))
  // Publish only layout changes. Re-rendering for each pixel would move focused cells.
  effect(() => {
    const next = plan.card
    const box = refs.box
    const active = box?.ownerDocument.activeElement
    // The same cell moves between two DOM parents. Browsers drop focus when
    // detaching it. Keep it only if the user hasn't focused something else.
    const hiding = hiddenKey !== hidden.join(',')
    if (
      (next !== narrow || hiding) &&
      box &&
      active instanceof HTMLElement &&
      box.contains(active)
    ) {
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
    if (hiding) hidden = plan.hidden.slice()
    narrow = next
    if (width > 0 && p.onLayoutChange) {
      const signature = density + '/' + hiddenKey
      if (refs.last === signature) return
      refs.last = signature
      p.onLayoutChange(density, plan.hidden.slice())
    }
  })
  function measure(box: HTMLDivElement) {
    refs.box = box
    // Swapping the table for cards changes its own height. Commit after the
    // observer delivery to avoid a second resize notification in the same frame.
    let frame = 0
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width
      // Font metrics can change the initial row height too. Never write a
      // reactive measurement during resize delivery, even on the first mount.
      const family = automatic ? '550 13px ' + getComputedStyle(box).fontFamily : font
      cancelAnimationFrame(frame)
      if (next > 0 && (next !== width || family !== font)) {
        frame = requestAnimationFrame(() => {
          font = family
          width = next
        })
      }
    })
    observer.observe(box)
    const doc = box.ownerDocument
    const refresh = () => {
      if (!box.isConnected || !automatic) return
      font = '550 13px ' + getComputedStyle(box).fontFamily
      revision++
    }
    const lang = new MutationObserver(refresh)
    lang.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] })
    doc.fonts?.addEventListener('loadingdone', refresh)

    onCleanup(() => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      lang.disconnect()
      doc.fonts?.removeEventListener('loadingdone', refresh)
    })
  }
  const cards = derived(() => narrow && !p.loading && rows.length > 0)
  return (
    <div
      class="bx-responsive-table"
      data-layout={density}
      data-columns={layout ? '' : undefined}
      ref={measure}
    >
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
              items={cardFields.map(({ label, index }) => ({ label, value: row[index] }))}
            />
          ))}
        </div>
      ) : (
        <Table
          caption={p.caption}
          columns={definitions.map((c) => c.title)}
          widths={widths}
          fitColumns={automatic}
          fixedRight={fixedRight}
          rows={rows}
          hiddenColumns={hidden}
          sticky={p.sticky}
          compact={plan.compact}
          bordered={p.bordered}
          loading={p.loading}
          emptyText={p.emptyText}
        />
      )}
    </div>
  )
}
