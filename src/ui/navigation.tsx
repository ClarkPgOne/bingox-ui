import { useConfig, useText } from './config'
import { derived, nextTick, onCleanup, type Child } from 'bingox'
import type { Model } from './forms'
import { Icon, type IconName } from './icon'
import { attachMenu } from './popup'

export type NavProps = Model<string> & { items: string[]; label?: string; disabledItems?: string[] }
function availableItem(p: NavProps, current: string) {
  if (p.value != null) return p.value
  if (p.items.includes(current) && !p.disabledItems?.includes(current)) return current
  return p.items.find((item) => !p.disabledItems?.includes(item)) ?? ''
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
export function Menu(p: NavProps & { horizontal?: boolean; icons?: IconName[] }) {
  let current = p.defaultValue ?? ''
  const selected = derived(() => availableItem(p, current))
  return (
    <nav
      aria-label={p.label}
      class="bx-menu"
      data-horizontal={p.horizontal ? '' : undefined}
      onKeyDown={(e: KeyboardEvent) => {
        const buttons = (e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>(
          ':scope > button:enabled',
        )
        neighbor(e, Array.from(buttons), !p.horizontal)?.focus()
      }}
    >
      {p.items.map((item, i) => (
        <button
          type="button"
          disabled={p.disabledItems?.includes(item)}
          aria-current={selected === item ? 'page' : undefined}
          onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true })
            current = item
            p.onUpdateValue?.(item)
          }}
        >
          {p.icons?.[i] && <Icon name={p.icons[i]} size={15} />}
          {item}
        </button>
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
  },
) {
  let current = p.defaultValue ?? ''
  const selected = derived(() => availableItem(p, current))
  const local = useText()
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
      <div
        role="tablist"
        aria-orientation={p.vertical ? 'vertical' : 'horizontal'}
        aria-label={p.label}
        onKeyDown={navigate}
      >
        {p.items.map((item) => (
          <button
            type="button"
            role="tab"
            disabled={p.disabledItems?.includes(item)}
            tabindex={selected === item ? 0 : -1}
            aria-selected={selected === item}
            onClick={(e) => {
              e.currentTarget.focus({ preventScroll: true })
              current = item
              p.onUpdateValue?.(item)
            }}
          >
            {item}
          </button>
        ))}
      </div>
      {p.onRemove && selected && (
        <button
          class="bx-tab-remove"
          type="button"
          onClick={(e) => remove(e.currentTarget.parentElement!)}
          aria-label={local('关闭 ', 'Close ') + selected}
        >
          <Icon name="close" size={15} />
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
  pages: number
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
  const last = derived(() => pageNumber(p.pages))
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
      <div class="bx-page-strip">
        <button
          class="bx-page-step"
          type="button"
          aria-label={prev}
          disabled={p.disabled || page <= 1}
          onClick={(e) => select(page - 1, e.currentTarget)}
        >
          <Icon name="left" size={17} />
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
                  <Icon name="more" size={17} />
                  <Icon name={item === 'back' ? 'chevronsLeft' : 'chevronsRight'} size={16} />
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
          <Icon name="right" size={17} />
        </button>
      </div>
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
              <Icon name="right" size={14} />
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
        <Icon name="down" size={16} />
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
                p.onSelect(item)
              }}
            >
              {item}
              {p.selected === item && <Icon name="check" size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
