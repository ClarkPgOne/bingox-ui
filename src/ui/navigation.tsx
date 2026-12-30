import { Select } from './select'
import { useConfig, useText } from './config'
import { derived, effect, nextTick, onCleanup, type Child } from 'bingox'
import type { Model } from './forms'
import type { IconSource } from './icon'
import ChevronsLeftIcon from '@bingox/ui/icons/chevronsLeft'
import ChevronsRightIcon from '@bingox/ui/icons/chevronsRight'
import UpIcon from '@bingox/ui/icons/up'
import CheckIcon from '@bingox/ui/icons/check'
import CloseIcon from '@bingox/ui/icons/close'
import DownIcon from '@bingox/ui/icons/down'
import LeftIcon from '@bingox/ui/icons/left'
import MoreIcon from '@bingox/ui/icons/more'
import RightIcon from '@bingox/ui/icons/right'
import { IconSlot } from './icon-slot'
import { attachMenu } from './popup'

export type NavProps = Model<string> & { items: string[]; label?: string; disabledItems?: string[] }
function availableItem(p: NavProps, current: string, submenus?: Record<string, string[]>) {
  const value = p.value ?? current
  const enabled = (item: string) => !p.disabledItems?.includes(item)
  if (
    enabled(value) &&
    p.items.some((item) => enabled(item) && (item === value || submenus?.[item]?.includes(value)))
  )
    return value
  return p.items.find(enabled) ?? ''
}
function neighbor(e: KeyboardEvent, items: HTMLButtonElement[], vertical: boolean) {
  const index = items.indexOf(e.target as HTMLButtonElement)
  if (index < 0 || e.altKey || e.ctrlKey || e.metaKey) return
  const rtl = !vertical && getComputedStyle(items[index]).direction === 'rtl'
  const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
  const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
  if (![previous, next, 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  if (e.key === 'Home') return items[0]
  if (e.key === 'End') return items.at(-1)
  return items[(index + (e.key === next ? 1 : -1) + items.length) % items.length]
}
export function Menu(
  p: NavProps & {
    horizontal?: boolean
    icons?: IconSource[]
    collapsed?: boolean
    submenus?: Record<string, string[]>
  },
) {
  let current = p.defaultValue ?? ''
  let open: string[] = []
  const selected = derived(() => availableItem(p, current, p.submenus))
  effect(() => {
    const enabled = open.filter(
      (item) => p.items.includes(item) && p.submenus?.[item] && !p.disabledItems?.includes(item),
    )
    if (enabled.length !== open.length) open = enabled
  })
  function choose(item: string, parent?: string) {
    if (p.disabledItems?.includes(item)) return
    if (parent !== undefined && p.disabledItems?.includes(parent)) return
    if (p.value === undefined) current = item
    p.onUpdateValue?.(item)
  }
  return (
    <nav
      aria-label={p.label}
      class="bx-menu"
      data-horizontal={p.horizontal ? '' : undefined}
      data-collapsed={p.collapsed ? '' : undefined}
      onKeyDown={(e: KeyboardEvent) => {
        const buttons = (e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>(
          ':scope button:enabled',
        )
        neighbor(e, Array.from(buttons), !p.horizontal)?.focus()
      }}
    >
      {p.items.map((item, i) => (
        <>
          <button
            aria-label={item}
            title={p.collapsed ? item : undefined}
            aria-expanded={p.submenus?.[item] ? open.includes(item) : undefined}
            type="button"
            disabled={p.disabledItems?.includes(item)}
            aria-current={selected === item ? 'page' : undefined}
            onClick={(e) => {
              if (p.disabledItems?.includes(item)) return
              e.currentTarget.focus({ preventScroll: true })
              if (p.submenus?.[item]) {
                open = open.includes(item) ? open.filter((v) => v !== item) : [...open, item]
                return
              }
              choose(item)
            }}
          >
            {p.icons?.[i] && <IconSlot source={p.icons[i]} size={15} />}
            {!p.collapsed || !p.icons?.[i] ? item : null}
            {p.submenus?.[item] && !p.collapsed && (
              open.includes(item) ? <UpIcon size={14} /> : <DownIcon size={14} />
            )}
          </button>
          {open.includes(item) &&
            p.submenus?.[item]?.map((sub) => (
              <button
                class="bx-submenu"
                type="button"
                aria-current={selected === sub ? 'page' : undefined}
                disabled={p.disabledItems?.includes(item) || p.disabledItems?.includes(sub)}
                onClick={() => choose(sub, item)}
              >
                {sub}
              </button>
            ))}
        </>
      ))}
    </nav>
  )
}

export function Tabs(
  p: NavProps & {
    panel?: (name: string) => Child
    variant?: 'line' | 'card' | 'pill'
    vertical?: boolean
    onRemove?: (name: string) => void
    onReorder?: (items: string[]) => void
    onContextMenu?: (item: string, event: MouseEvent) => void
    scrollable?: boolean
  },
) {
  let current = p.defaultValue ?? ''
  const selected = derived(() => availableItem(p, current))
  const local = useText()
  const dragged = { value: '' }
  let overflow = false
  let atStart = true
  let atEnd = false
  const refs: { list?: HTMLDivElement } = {}

  function edges(list: HTMLElement) {
    const offset = Math.abs(list.scrollLeft)
    atStart = offset < 1
    atEnd = list.scrollWidth - list.clientWidth - offset < 1
  }

  // Move only the strip. scrollIntoView would also move the containing page or dialog.
  function reveal(list: HTMLElement) {
    const active = list.querySelector<HTMLElement>('[role=tab][aria-selected=true]')
    if (!active || p.vertical || !list.clientWidth) return
    const view = list.getBoundingClientRect()
    const tab = active.getBoundingClientRect()
    const gap = Math.min(10, Math.max(0, (view.width - tab.width) / 2))
    const left = tab.left - view.left - gap
    const right = tab.right - view.right + gap
    if (tab.width > view.width)
      list.scrollLeft += getComputedStyle(list).direction === 'rtl' ? right : left
    else if (left < 0 || right > 0) list.scrollLeft += left < 0 ? left : right
    edges(list)
  }

  function measureTabs(list: HTMLDivElement) {
    refs.list = list
    let frame = 0
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        // Compare against the full bar so the arrows never create their own overflow.
        const width = list.parentElement?.clientWidth ?? 0
        overflow = !p.vertical && width > 0 && list.scrollWidth > width
        if (overflow) reveal(list)
      })
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(list)
    const changes = new MutationObserver(schedule)
    changes.observe(list, {
      childList: true,
      subtree: true,
      attributeFilter: ['aria-selected', 'aria-orientation'],
    })
    onCleanup(() => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      changes.disconnect()
    })
  }

  function scrollTabs(direction: number) {
    const list = refs.list
    if (!list) return
    const sign = getComputedStyle(list).direction === 'rtl' ? -direction : direction
    list.scrollLeft += sign * list.clientWidth * 0.8
    edges(list)
  }
  function reorder(a: string, b: string) {
    if (!p.onReorder || !a || !b || a === b || p.disabledItems?.includes(b)) return
    const list = p.items.slice()
    const index = list.indexOf(a)
    if (index < 0) return
    list.splice(index, 1)
    list.splice(p.items.indexOf(b), 0, a)
    p.onReorder(list)
  }
  function remove(root: HTMLElement) {
    if (!selected || !p.onRemove) return
    p.onRemove(selected)
    nextTick().then(() =>
      root.querySelector<HTMLButtonElement>('[role=tab][aria-selected=true]:enabled')?.focus(),
    )
  }
  function navigate(e: KeyboardEvent) {
    const parent = e.currentTarget as HTMLElement
    if (
      e.key === 'Delete' &&
      p.onRemove &&
      (e.target as HTMLElement).getAttribute('aria-selected') === 'true'
    ) {
      e.preventDefault()
      remove(parent)
      return
    }
    const list = Array.from(parent.querySelectorAll<HTMLButtonElement>('button[role=tab]:enabled'))
    const target = neighbor(e, list, !!p.vertical)
    if (!target) return
    target.click()
    target.focus()
  }
  return (
    <div class="bx-tabs" data-variant={p.variant} data-vertical={p.vertical ? '' : undefined}>
      <div class="bx-tabs-bar">
        {overflow && (
          <button
            class="bx-tab-scroll"
            type="button"
            tabindex="-1"
            aria-label={local('向前滚动标签页', 'Scroll tabs backward')}
            disabled={atStart}
            onClick={() => scrollTabs(-1)}
          >
            <LeftIcon size={16} />
          </button>
        )}
        <div
          ref={measureTabs}
          role="tablist"
          onScroll={(e: Event) => edges(e.currentTarget as HTMLElement)}
          data-scrollable={p.scrollable ? '' : undefined}
          aria-orientation={p.vertical ? 'vertical' : 'horizontal'}
          aria-label={p.label}
          onKeyDown={navigate}
        >
          {p.items.map((item) => (
            <button
              type="button"
              role="tab"
              draggable={!!p.onReorder && !p.disabledItems?.includes(item)}
              onDragStart={(e: DragEvent) => {
                dragged.value = item
                e.dataTransfer?.setData('text/plain', item)
              }}
              onDragOver={(e: DragEvent) => {
                if (dragged.value) e.preventDefault()
              }}
              onDrop={(e: DragEvent) => {
                e.preventDefault()
                reorder(dragged.value, item)
                dragged.value = ''
              }}
              onDragEnd={() => (dragged.value = '')}
              onContextMenu={(e: MouseEvent) => {
                if (p.onContextMenu) {
                  e.preventDefault()
                  p.onContextMenu(item, e)
                }
              }}
              onKeyDown={(e: KeyboardEvent) => {
                if (!p.onReorder || !e.altKey || !['ArrowLeft', 'ArrowRight'].includes(e.key))
                  return
                e.preventDefault()
                e.stopPropagation()
                const list = (e.currentTarget as HTMLElement).parentElement!
                const i = p.items.indexOf(item) + (e.key === 'ArrowRight' ? 1 : -1)
                reorder(item, p.items[i])
                nextTick().then(() => {
                  const index = p.items.indexOf(item)
                  if (index >= 0) list.querySelectorAll('button')[index]?.focus()
                })
              }}
              disabled={p.disabledItems?.includes(item)}
              tabindex={selected === item ? 0 : -1}
              aria-selected={selected === item}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true })
                if (item === selected) return reveal(e.currentTarget.parentElement!)
                if (p.value === undefined) current = item
                p.onUpdateValue?.(item)
              }}
            >
              {item}
            </button>
          ))}
        </div>
        {overflow && (
          <button
            class="bx-tab-scroll"
            type="button"
            tabindex="-1"
            aria-label={local('向后滚动标签页', 'Scroll tabs forward')}
            disabled={atEnd}
            onClick={() => scrollTabs(1)}
          >
            <RightIcon size={16} />
          </button>
        )}
      </div>
      {p.onRemove && selected && (
        <button
          class="bx-tab-remove"
          type="button"
          onClick={(e) => remove(e.currentTarget.parentElement!)}
          aria-label={local('关闭 ', 'Close ') + selected}
        >
          <CloseIcon size={15} />
        </button>
      )}
      {p.panel && selected && (
        <div role="tabpanel" tabindex="0" aria-label={selected}>
          {p.panel(selected)}
        </div>
      )}
    </div>
  )
}

export type PaginationProps = Model<number> & {
  pages?: number
  total?: number
  pageSize?: number
  pageSizes?: number[]
  onPageSizeChange?: (size: number) => void
  showTotal?: boolean
  label?: string
  previous?: string
  next?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'outline' | 'soft' | 'solid'
  shape?: 'default' | 'circle'
  showText?: boolean
  simple?: boolean
  showQuickJumper?: boolean
  disabled?: boolean
  hideOnSinglePage?: boolean
}

function pageNumber(n: number) {
  return Number.isFinite(n) ? Math.max(1, Math.trunc(n)) : 1
}

// Seven stable slots, even for a collection with millions of pages.
function pageRange(page: number, last: number): (number | 'back' | 'forward')[] {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, 'forward', last]
  if (page >= last - 3) return [1, 'back', last - 4, last - 3, last - 2, last - 1, last]
  return [1, 'back', page - 1, page, page + 1, 'forward', last]
}

export function Pagination(p: PaginationProps) {
  let current = p.defaultValue ?? 1
  const settings = useConfig()
  const zh = derived(() => (settings.locale ?? document.documentElement.lang).startsWith('zh'))
  const prev = derived(() => p.previous ?? (zh ? '上一页' : 'Previous'))
  const next = derived(() => p.next ?? (zh ? '下一页' : 'Next'))
  let perPage = pageNumber(p.pageSize ?? p.pageSizes?.[0] ?? 10)
  const size = derived(() => pageNumber(p.pageSize ?? perPage))
  const last = derived(() =>
    pageNumber(p.total == null ? (p.pages ?? 1) : Math.ceil(p.total / size)),
  )
  const page = derived(() => Math.min(last, pageNumber(p.value ?? current)))
  const range = derived(() => pageRange(page, last))
  // Measure only the space between the arrows, including inside split panes.
  let available = Infinity
  function measure(el: HTMLDivElement) {
    // Swap the controls after the resize notification, outside layout delivery.
    let frame = 0
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      cancelAnimationFrame(frame)
      if (width > 0 && width !== available) frame = requestAnimationFrame(() => (available = width))
    })
    observer.observe(el)
    onCleanup(() => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    })
  }
  const compact = derived(
    () => available < range.length * Math.max(26, String(last).length * 9 + 8),
  )
  const pageLabel = (n: number) => (zh ? '第 ' + n + ' 页' : 'Page ' + n)
  function jumpTarget(direction: 'back' | 'forward') {
    return direction === 'back' ? Math.max(2, page - 5) : Math.min(last - 1, page + 5)
  }
  function jumpLabel(direction: 'back' | 'forward') {
    const target = jumpTarget(direction)
    return zh ? '跳至第 ' + target + ' 页' : 'Jump to page ' + target
  }
  function select(n: number, origin: HTMLElement) {
    const target = Math.min(last, pageNumber(n))
    if (p.disabled || page === target) return
    const nav = origin.closest('.bx-pages')
    const focused = document.activeElement === origin
    current = target
    p.onUpdateValue?.(target)
    // Replacing the numbered buttons or disabling an arrow must not lose keyboard focus.
    if (focused)
      nextTick().then(() => {
        if (nav?.isConnected && (!origin.isConnected || origin.matches(':disabled')))
          nav.querySelector<HTMLElement>('[aria-current="page"]')?.focus({ preventScroll: true })
      })
  }
  function navigate(event: KeyboardEvent) {
    const origin = event.target
    if (
      !(origin instanceof HTMLElement) ||
      origin instanceof HTMLInputElement ||
      !!origin.closest('.bx-page-size') ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return
    const target = { ArrowLeft: page - 1, ArrowRight: page + 1, Home: 1, End: last }[event.key]
    if (target === undefined) return
    event.preventDefault()
    select(target, origin)
  }
  function jump(event: KeyboardEvent) {
    if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return
    event.preventDefault()
    event.stopPropagation()
    const input = event.currentTarget as HTMLInputElement
    const raw = input.value.trim()
    input.value = String(page)
    if (event.key === 'Enter' && /^\d+$/.test(raw)) select(Number(raw), input)
    nextTick().then(() => input.select())
  }
  return (
    <nav
      class="bx-pages"
      aria-label={p.label ?? (zh ? '分页' : 'Pagination')}
      data-size={p.size}
      data-variant={p.variant}
      data-shape={p.shape}
      hidden={p.hideOnSinglePage && last === 1}
      onKeyDown={navigate}
    >
      {p.showTotal && p.total != null && (
        <span class="bx-total">{zh ? '共 ' + p.total + ' 条' : p.total + ' items'}</span>
      )}
      <div class="bx-page-strip">
        <button
          class="bx-page-step"
          type="button"
          aria-label={prev}
          disabled={p.disabled || page <= 1}
          onClick={(e) => select(page - 1, e.currentTarget)}
        >
          <LeftIcon size={17} />
          {p.showText && <span>{prev}</span>}
        </button>
        <div
          class="bx-page-range"
          ref={measure}
          style={
            p.simple
              ? ''
              : '--bx-slots:' + range.length + ';--bx-digits:' + String(last).length + 'ch'
          }
        >
          {p.simple || compact ? (
            <span class="bx-page-summary" aria-current="page" tabindex="-1" aria-live="polite">
              <strong>{page}</strong>
              <span>/</span>
              <span>{last}</span>
            </span>
          ) : (
            range.map((item) =>
              typeof item === 'number' ? (
                <button
                  type="button"
                  aria-current={page === item ? 'page' : undefined}
                  aria-label={pageLabel(item)}
                  disabled={p.disabled}
                  onClick={(e) => select(item, e.currentTarget)}
                >
                  {item}
                </button>
              ) : (
                <button
                  class="bx-page-gap"
                  type="button"
                  title={jumpLabel(item)}
                  aria-label={jumpLabel(item)}
                  disabled={p.disabled}
                  onClick={(e) => select(jumpTarget(item), e.currentTarget)}
                >
                  <MoreIcon size={17} />
                  {item === 'back' ? <ChevronsLeftIcon size={16} /> : <ChevronsRightIcon size={16} />}
                </button>
              ),
            )
          )}
        </div>
        <button
          class="bx-page-step"
          type="button"
          aria-label={next}
          disabled={p.disabled || page >= last}
          onClick={(e) => select(page + 1, e.currentTarget)}
        >
          {p.showText && <span>{next}</span>}
          <RightIcon size={17} />
        </button>
      </div>
      {p.pageSizes?.length && (
        <span class="bx-page-size">
          <Select
            size="sm"
            label={zh ? '每页条数' : 'Page size'}
            disabled={p.disabled}
            options={[...new Set([size, ...p.pageSizes])]
              .sort((a, b) => a - b)
              .map((n) => ({ value: String(n), label: n + (zh ? ' 条/页' : ' / page') }))}
            value={String(size)}
            onUpdateValue={(v) => {
              perPage = Number(v)
              current = 1
              p.onPageSizeChange?.(perPage)
              p.onUpdateValue?.(1)
            }}
          />
        </span>
      )}
      {p.showQuickJumper && (
        <label class="bx-page-jump">
          {zh ? '跳至' : 'Go to'}
          <input
            type="text"
            inputmode="numeric"
            autocomplete="off"
            aria-label={zh ? '跳转页码' : 'Page number'}
            value={String(page)}
            disabled={p.disabled}
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={jump}
            onBlur={(e) => (e.currentTarget.value = String(page))}
          />
          {zh ? '页' : ''}
        </label>
      )}
    </nav>
  )
}

export function Breadcrumb(p: {
  separator?: string
  items: { label: string; href?: string }[]
  label?: string
}) {
  return (
    <nav class="bx-crumbs" aria-label={p.label ?? 'Breadcrumb'}>
      {p.items.map((item, i) => (
        <span>
          {i > 0 &&
            (p.separator != null ? (
              <span aria-hidden="true">{p.separator}</span>
            ) : (
              <RightIcon size={14} />
            ))}
          {item.href && i < p.items.length - 1 ? (
            <a href={item.href}>{item.label}</a>
          ) : (
            <span aria-current={i === p.items.length - 1 ? 'page' : undefined}>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

let dropdownSequence = 0
export function Dropdown(p: {
  label: string
  disabled?: boolean
  disabledItems?: string[]
  selected?: string
  placement?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  width?: number
  items: string[]
  onSelect: (item: string) => void
}) {
  const id = 'bx-dropdown-' + ++dropdownSequence
  const refs = {} as { trigger: HTMLButtonElement }
  let open = false
  effect(() => {
    if (p.disabled || !p.items.length) open = false
  })
  function dismiss() {
    open = false
    refs.trigger.focus({ preventScroll: true })
  }
  function navigate(e: KeyboardEvent) {
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      e.stopPropagation()
      dismiss()
      return
    }
    if (p.disabled || !p.items.length || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key))
      return
    if (!open && (e.key === 'Home' || e.key === 'End')) return
    e.preventDefault()
    open = true
    nextTick().then(() => {
      const list = document
        .getElementById(id)
        ?.querySelectorAll<HTMLButtonElement>('button:enabled')
      if (!list?.length) return
      const i = Array.from(list).indexOf(e.target as HTMLButtonElement)
      const next = {
        Home: 0,
        End: list.length - 1,
        ArrowDown: (i + 1) % list.length,
        ArrowUp: i <= 0 ? list.length - 1 : i - 1,
      }[e.key]
      if (next !== undefined) list[next].focus()
    })
  }
  return (
    <div class="bx-dropdown" onKeyDown={navigate}>
      <button
        type="button"
        class="bx-btn bx-btn-default bx-md"
        ref={(el) => {
          refs.trigger = el
        }}
        disabled={p.disabled || !p.items.length}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true })
          open = !open
        }}
      >
        <span>{p.label}</span>
        <DownIcon size={16} />
      </button>
      {open && (
        <div
          id={id}
          class="bx-dropdown-panel"
          tabindex="-1"
          role="group"
          aria-label={p.label}
          popover="manual"
          ref={(el) =>
            attachMenu(
              el,
              refs.trigger,
              () => (open = false),
              p.width,
              264,
              p.placement === 'top',
              p.align,
            )
          }
        >
          {p.items.map((item) => (
            <button
              type="button"
              disabled={p.disabledItems?.includes(item)}
              aria-pressed={p.selected == null ? undefined : p.selected === item}
              onClick={() => {
                dismiss()
                if (!p.disabled) p.onSelect(item)
              }}
            >
              {item}
              {p.selected === item && <CheckIcon size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
