import { type Child, derived, effect, nextTick, onCleanup } from 'bingox'
import type { IconSource } from './icon'
import ChevronsLeftIcon from '@bingox/ui/icons/chevronsLeft'
import CloseIcon from '@bingox/ui/icons/close'
import DownIcon from '@bingox/ui/icons/down'
import MenuIcon from '@bingox/ui/icons/menu'
import PlusIcon from '@bingox/ui/icons/plus'
import BoxIcon from '@bingox/ui/icons/box'
import CheckIcon from '@bingox/ui/icons/check'
import LeftIcon from '@bingox/ui/icons/left'
import RightIcon from '@bingox/ui/icons/right'
import { IconSlot } from './icon-slot'
import { attachMenu } from './popup'
import { Drawer } from './feedback'
import { useConfig } from './config'
import type { Model } from './forms'

export type ActionItem = {
  label: string
  value: string
  icon?: IconSource
  shortcut?: string
  disabled?: boolean
  danger?: boolean
  separator?: boolean
  checked?: boolean
  radio?: boolean
  children?: ActionItem[]
  badge?: number | string
  group?: string
}
type Actions = { items: ActionItem[]; onSelect?: (value: string) => void; label?: string }
function ActionPanel(
  p: Actions & {
    anchor: HTMLElement
    point?: { x: number; y: number }
    close: (focus?: boolean) => void
    nested?: boolean
    dismiss?: () => void
  },
) {
  let sub = -1
  const refs = {} as {
    trigger: HTMLButtonElement
    timer: ReturnType<typeof setTimeout>
    returned?: HTMLButtonElement
  }
  // A hover timer or an open submenu can outlive its original item.
  effect(() => {
    if (sub < 0) return
    const item = p.items[sub]
    if (!item?.children?.length || item.disabled) sub = -1
    else {
      const trigger = refs.trigger
      nextTick().then(() => {
        if (trigger === refs.trigger && !trigger.isConnected) sub = -1
      })
    }
  })
  function back() {
    clearTimeout(refs.timer)
    // A stacked Back button can uncover its own trigger under a stationary pointer.
    // Ignore that hover until the pointer leaves, while keeping clicks and arrows active.
    if (refs.trigger?.closest('.bx-actions[data-covered]')) refs.returned = refs.trigger
    sub = -1
    nextTick().then(() => refs.trigger?.focus({ preventScroll: true }))
  }
  function openChild(button: HTMLButtonElement, index: number) {
    clearTimeout(refs.timer)
    if (
      !button.isConnected ||
      button.disabled ||
      p.items[index]?.disabled ||
      !p.items[index]?.children?.length
    )
      return
    refs.returned = undefined
    refs.trigger = button
    sub = index
  }
  onCleanup(() => clearTimeout(refs.timer))
  function controls(el: HTMLElement) {
    return Array.from(el.querySelectorAll<HTMLButtonElement>(':scope > button[data-index]:enabled'))
  }
  function connect(el: HTMLDivElement) {
    if (p.nested) {
      const events = new AbortController()
      const parent = p.anchor.closest<HTMLElement>('.bx-actions')!
      function place() {
        const r = p.anchor.getBoundingClientRect()
        const w = document.documentElement.clientWidth,
          h = document.documentElement.clientHeight
        const bounds = parent.getBoundingClientRect()
        const right = bounds.right + el.offsetWidth <= w - 8
        const left = bounds.left - el.offsetWidth >= 8
        // If neither side fits, drill into the same slot and use the back control.
        const stacked = !right && !left
        parent.toggleAttribute('data-covered', stacked)
        const x = stacked ? bounds.left : right ? bounds.right : bounds.left - el.offsetWidth
        el.style.left = Math.max(8, Math.min(x, w - el.offsetWidth - 8)) + 'px'
        const y = stacked ? bounds.top : r.top - 5
        el.style.top = Math.max(8, Math.min(y, h - el.offsetHeight - 8)) + 'px'
      }
      queueMicrotask(() => {
        if (!el.isConnected || events.signal.aborted) return
        el.showPopover?.()
        place()
        window.addEventListener('resize', place, { signal: events.signal })
        document.addEventListener('scroll', place, { signal: events.signal, capture: true })
      })
      onCleanup(() => {
        events.abort()
        parent.removeAttribute('data-covered')
      })
    } else if (!p.point) attachMenu(el, p.anchor, () => p.close(), 204, 340)
    else {
      const events = new AbortController(),
        signal = events.signal
      const dismiss = (e: Event) => {
        if (!e.composedPath().includes(el)) p.close()
      }
      const place = () => {
        const width = document.documentElement.clientWidth,
          height = document.documentElement.clientHeight
        el.style.left = Math.max(8, Math.min(p.point!.x, width - el.offsetWidth - 8)) + 'px'
        el.style.top = Math.max(8, Math.min(p.point!.y, height - el.offsetHeight - 8)) + 'px'
      }
      queueMicrotask(() => {
        if (signal.aborted || !el.isConnected) return
        el.showPopover?.()
        place()
        document.addEventListener('pointerdown', dismiss, { capture: true, signal })
        document.addEventListener('focusin', dismiss, { signal })
        document.addEventListener('scroll', dismiss, { capture: true, signal })
        window.addEventListener('resize', place, { signal })
      })
      onCleanup(() => events.abort())
    }
    queueMicrotask(() => {
      if (el.isConnected) (controls(el)[0] ?? el).focus({ preventScroll: true })
    })
  }
  return (
    <div
      class="bx-float bx-actions"
      role="menu"
      aria-label={p.label}
      tabindex="-1"
      popover="manual"
      ref={connect}
      onKeyDown={(e) => {
        if (e.target instanceof Element && e.target.closest('[role=menu]') !== e.currentTarget)
          return
        if (p.nested && (e.key === 'ArrowLeft' || e.key === 'Escape')) {
          e.preventDefault()
          e.stopPropagation()
          p.dismiss?.()
          return
        }
        if (e.key === 'ArrowRight') {
          const button = document.activeElement as HTMLButtonElement
          const index = Number(button?.dataset.index)
          if (p.items[index]?.children?.length) {
            e.preventDefault()
            e.stopPropagation()
            openChild(button, index)
            return
          }
        }
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          p.close(true)
          return
        }
        if (e.key === 'Tab') {
          p.close(true)
          return
        }
        if (!['Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
        e.preventDefault()
        e.stopPropagation()
        const list = controls(e.currentTarget)
        const index = list.indexOf(document.activeElement as HTMLButtonElement)
        list[
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? list.length - 1
              : (index + (e.key === 'ArrowUp' ? -1 : 1) + list.length) % list.length
        ]?.focus()
      }}
    >
      {p.nested && (
        <button type="button" class="bx-sub-back" tabindex="-1" onClick={() => p.dismiss?.()}>
          <LeftIcon size={14} />
          {p.label}
        </button>
      )}
      {p.items.map((item, i) => (
        <>
          <span role="separator" hidden={!item.separator} />
          <button
            type="button"
            role={
              item.checked == null ? 'menuitem' : item.radio ? 'menuitemradio' : 'menuitemcheckbox'
            }
            aria-checked={item.checked}
            aria-haspopup={item.children?.length ? 'menu' : undefined}
            aria-expanded={item.children?.length ? i === sub : undefined}
            data-index={i}
            onPointerEnter={(e: PointerEvent) => {
              clearTimeout(refs.timer)
              const button = e.currentTarget as HTMLButtonElement
              if (e.pointerType === 'touch') return
              if (refs.returned === button) return
              refs.returned = undefined
              if (item.children?.length && !item.disabled)
                refs.timer = setTimeout(() => openChild(button, i), 180)
              else if (sub !== -1) sub = -1
            }}
            onPointerLeave={() => {
              refs.returned = undefined
              clearTimeout(refs.timer)
            }}
            tabindex="-1"
            disabled={item.disabled}
            data-danger={item.danger ? '' : undefined}
            onClick={(e) => {
              if (!e.currentTarget.isConnected || item.disabled) return
              if (item.children?.length) {
                openChild(e.currentTarget, i)
                return
              }
              p.close(true)
              p.onSelect?.(item.value)
            }}
          >
            {item.checked != null ? (
              <span class="bx-checkmark">
                {item.checked && (item.radio ? <i /> : <CheckIcon size={15} />)}
              </span>
            ) : (
              item.icon && <IconSlot source={item.icon} size={15} />
            )}
            {item.label}
            {item.shortcut && <small>{item.shortcut}</small>}
            {item.children?.length ? <RightIcon size={14} /> : null}
          </button>
          {i === sub && !item.disabled && !!item.children?.length && (
            <ActionPanel
              anchor={refs.trigger}
              nested
              label={item.label}
              items={item.children!}
              onSelect={p.onSelect}
              dismiss={back}
              close={p.close}
            />
          )}
        </>
      ))}
    </div>
  )
}
export function ContextMenu(p: Actions & { children?: Child; disabled?: boolean }) {
  const refs = {} as { anchor: HTMLDivElement; timer?: ReturnType<typeof setTimeout> }
  let point: { x: number; y: number } | undefined
  function close(focus = false) {
    point = undefined
    if (focus) refs.anchor.focus({ preventScroll: true })
  }
  function stop() {
    clearTimeout(refs.timer)
  }
  function show(x: number, y: number) {
    stop()
    if (p.disabled || !p.items.length) return
    if (point) close()
    nextTick().then(() => {
      if (!p.disabled && p.items.length) point = { x, y }
    })
  }
  onCleanup(stop)
  effect(() => {
    if (p.disabled || !p.items.length) {
      stop()
      point = undefined
    }
  })
  return (
    <div
      class="bx-context"
      tabindex={p.disabled ? -1 : 0}
      aria-label={p.label}
      aria-haspopup="menu"
      aria-expanded={!!point}
      ref={(el) => {
        refs.anchor = el
      }}
      onContextMenu={(e: MouseEvent) => {
        if (!p.disabled) {
          e.preventDefault()
          show(e.clientX, e.clientY)
        }
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') {
          stop()
          refs.timer = setTimeout(() => show(e.clientX, e.clientY), 540)
        }
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerMove={stop}
      onKeyDown={(e) => {
        if (!p.disabled && (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) {
          e.preventDefault()
          const r = refs.anchor.getBoundingClientRect()
          show(r.left + 10, r.top + 10)
        }
      }}
    >
      {p.children}
      {point && (
        <ActionPanel
          anchor={refs.anchor}
          point={point}
          items={p.items}
          label={p.label}
          onSelect={p.onSelect}
          close={close}
        />
      )}
    </div>
  )
}
export function Menubar(p: {
  menus: { label: string; items: ActionItem[]; disabled?: boolean; icon?: IconSource }[]
  variant?: 'outline' | 'plain' | 'soft'
  label?: string
  onSelect?: (value: string) => void
}) {
  let active = -1
  let cursor = -1
  effect(() => {
    const menus = p.menus
    if (!menus[cursor] || menus[cursor].disabled) cursor = menus.findIndex((m) => !m.disabled)
    if (active >= 0 && (!menus[active]?.items.length || menus[active].disabled)) active = -1
  })
  const refs = {} as { bar: HTMLDivElement }
  const trigger = (i: number) => refs.bar.querySelectorAll<HTMLButtonElement>(':scope > button')[i]
  function close(focus = false) {
    active = -1
    if (focus) trigger(cursor)?.focus({ preventScroll: true })
  }
  function go(i: number, open: boolean) {
    if (!p.menus[i] || p.menus[i].disabled) return
    cursor = i
    trigger(i)?.focus({ preventScroll: true })
    active = open && p.menus[i].items.length ? i : -1
  }
  function handle(e: KeyboardEvent) {
    const l = p.menus.length
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      const delta = e.key === 'ArrowLeft' || e.key === 'End' ? -1 : 1
      let index = e.key === 'Home' ? 0 : e.key === 'End' ? l - 1 : (cursor + l + delta) % l
      for (let n = 0; n < l && p.menus[index]?.disabled; n++) index = (index + l + delta) % l
      go(index, active !== -1)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      go(cursor, true)
    }
  }
  return (
    <div
      class="bx-menubar"
      data-variant={p.variant}
      ref={(el) => {
        refs.bar = el
      }}
      role="menubar"
      aria-label={p.label}
      onKeyDown={handle}
    >
      {p.menus.map((menu, i) => (
        <button
          type="button"
          role="menuitem"
          tabindex={i === cursor ? 0 : -1}
          disabled={menu.disabled}
          aria-haspopup="menu"
          aria-expanded={i === active}
          onFocus={() => {
            cursor = i
          }}
          onPointerEnter={() => {
            if (active >= 0 && i !== active) go(i, true)
          }}
          onClick={() => go(i, active !== i)}
        >
          {menu.icon && <IconSlot source={menu.icon} size={15} />}
          {menu.label}
        </button>
      ))}
      {p.menus.map((menu, i) => (
        <>
          {active === i && (
            <ActionPanel
              anchor={trigger(i)}
              items={menu.items}
              label={menu.label}
              close={close}
              onSelect={p.onSelect}
            />
          )}
        </>
      ))}
    </div>
  )
}
// Only scroll the nearest constrained menu container. scrollIntoView would
// also move the document and can displace a dialog containing the sidebar.
function followSelection(nav: HTMLElement) {
  function reveal() {
    const item = nav.querySelector<HTMLElement>('[aria-current="page"]')
    if (!item?.getClientRects().length) return
    for (let box: HTMLElement | null = nav; box && box !== document.body; box = box.parentElement) {
      if (
        box.scrollHeight <= box.clientHeight ||
        !/^(auto|scroll)$/.test(getComputedStyle(box).overflowY)
      )
        continue
      const top = box.getBoundingClientRect().top + box.clientTop
      const bottom = top + box.clientHeight
      const row = item.getBoundingClientRect()
      if (row.top < top) box.scrollTop += row.top - top
      else if (row.bottom > bottom) box.scrollTop += row.bottom - bottom
      break
    }
  }
  const selection = new MutationObserver(reveal)
  selection.observe(nav, { subtree: true, childList: true, attributeFilter: ['aria-current'] })
  const size = new ResizeObserver(reveal)
  size.observe(nav)
  nextTick().then(() => {
    if (nav.isConnected && nav.parentElement) size.observe(nav.parentElement)
  })
  onCleanup(() => {
    selection.disconnect()
    size.disconnect()
  })
}
export function Sidebar(
  p: Model<string> &
    Actions & {
      collapsed?: boolean
      defaultCollapsed?: boolean
      onUpdateCollapsed?: (v: boolean) => void
      breakpoint?: number
      variant?: 'outline' | 'soft' | 'plain'
      side?: 'left' | 'right'
      footer?: Child
      collapsibleGroups?: boolean
    },
) {
  const settings = useConfig()
  const zh = derived(() => (settings.locale ?? document.documentElement.lang).startsWith('zh'))
  let current = p.defaultValue
  const selected = derived(() => {
    if (p.value !== undefined) return p.value
    return (
      p.items.find((item) => !item.disabled && current === item.value)?.value ??
      p.items.find((item) => !item.disabled)?.value
    )
  })
  let compact = p.defaultCollapsed ?? false
  let small = false
  let drawer = false
  const collapsed = derived(() => !small && (p.collapsed ?? compact))
  const label = derived(() => p.label ?? (zh ? '导航' : 'Navigation'))
  function measure() {
    function update() {
      small = window.innerWidth <= (p.breakpoint ?? 640)
      if (!small) drawer = false
    }
    update()
    window.addEventListener('resize', update)
    onCleanup(() => window.removeEventListener('resize', update))
  }
  function choose(item: ActionItem) {
    if (p.value === undefined) current = item.value
    p.onUpdateValue?.(item.value)
    p.onSelect?.(item.value)
    drawer = false
  }
  let hidden: string[] = []
  const previous = { value: '', group: '' }
  effect(() => {
    const value = selected ?? ''
    const group = p.items.find((item) => item.value === value)?.group ?? ''
    if (previous.value === value && previous.group === group) return
    previous.value = value
    previous.group = group
    if (group && hidden.includes(group)) hidden = hidden.filter((v) => v !== group)
  })
  function list() {
    return (
      <nav ref={followSelection} aria-label={label}>
        {p.items.map((item, i) => (
          <>
            {!collapsed &&
              item.group &&
              item.group !== p.items[i - 1]?.group &&
              (p.collapsibleGroups ? (
                <button
                  type="button"
                  class="bx-side-group"
                  aria-expanded={!hidden.includes(item.group)}
                  onClick={() => {
                    const group = item.group!
                    hidden = hidden.includes(group)
                      ? hidden.filter((v) => v !== group)
                      : [...hidden, group]
                  }}
                >
                  {item.group}
                  {hidden.includes(item.group) ? <RightIcon size={13} /> : <DownIcon size={13} />}
                </button>
              ) : (
                <strong class="bx-side-group">{item.group}</strong>
              ))}
            {(collapsed || !item.group || !hidden.includes(item.group)) && (
              <button
                type="button"
                aria-label={item.label}
                title={item.label}
                disabled={item.disabled}
                aria-current={selected === item.value ? 'page' : undefined}
                onClick={() => choose(item)}
              >
                <IconSlot source={item.icon ?? BoxIcon} size={17} />
                {!collapsed && item.label}
                {!collapsed && item.badge != null && <small>{item.badge}</small>}
              </button>
            )}
          </>
        ))}
        {!collapsed && p.footer != null && <footer>{p.footer}</footer>}
      </nav>
    )
  }
  return (
    <div
      class="bx-sidebar"
      data-variant={p.variant}
      ref={measure}
      data-compact={collapsed || small ? '' : undefined}
    >
      <button
        type="button"
        aria-expanded={small ? drawer : !collapsed}
        aria-label={label}
        onClick={() => {
          if (small) drawer = true
          else {
            compact = !collapsed
            p.onUpdateCollapsed?.(compact)
          }
        }}
      >
        {collapsed || small ? <MenuIcon size={17} /> : <ChevronsLeftIcon size={17} />}
        {!collapsed && !small && label}
      </button>
      {small ? (
        <Drawer
          open={drawer}
          onUpdateOpen={(v) => {
            drawer = v
          }}
          title={label}
          placement={p.side ?? 'left'}
        >
          {list()}
        </Drawer>
      ) : (
        list()
      )}
    </div>
  )
}
export function FloatButton(p: {
  label: string
  icon?: IconSource
  inline?: boolean
  variant?: 'primary' | 'default' | 'soft'
  shape?: 'circle' | 'square'
  description?: string
  badge?: number
  placement?: 'top' | 'bottom'
  open?: boolean
  onUpdateOpen?: (v: boolean) => void
  disabled?: boolean
  actions?: ActionItem[]
  onClick?: () => void
  onSelect?: (value: string) => void
}) {
  let current = false
  const open = derived(() => !p.disabled && !!p.actions?.length && (p.open ?? current))
  effect(() => {
    if ((p.disabled || !p.actions?.length) && current) {
      current = false
      p.onUpdateOpen?.(false)
    }
  })
  function toggle(v: boolean) {
    if (p.open === undefined) current = v
    p.onUpdateOpen?.(v)
  }
  const refs = {} as { button: HTMLButtonElement }
  function close() {
    toggle(false)
    refs.button.focus({ preventScroll: true })
  }
  return (
    <div
      class="bx-floating"
      data-variant={p.variant}
      data-shape={p.shape}
      data-inline={p.inline ? '' : undefined}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          close()
        }
      }}
    >
      <button
        ref={(el) => {
          refs.button = el
        }}
        type="button"
        disabled={p.disabled}
        aria-label={p.label}
        title={p.label}
        aria-expanded={p.actions?.length ? open : undefined}
        onClick={() => {
          if (p.actions?.length) toggle(!open)
          else p.onClick?.()
        }}
      >
        <IconSlot source={open ? CloseIcon : (p.icon ?? PlusIcon)} size={20} />
        {p.description && <span>{p.description}</span>}
        {!!p.badge && <sup>{p.badge > 99 ? '99+' : p.badge}</sup>}
      </button>
      {open && (
        <div
          class="bx-float bx-actions"
          popover="manual"
          ref={(el) =>
            attachMenu(
              el,
              refs.button,
              () => {
                toggle(false)
              },
              164,
              300,
              p.placement !== 'bottom',
            )
          }
        >
          {p.actions?.map((a) => (
            <button
              type="button"
              disabled={a.disabled}
              onClick={() => {
                close()
                p.onSelect?.(a.value)
              }}
            >
              {a.icon && <IconSlot source={a.icon} size={16} />}
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
