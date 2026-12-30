import { ChoiceList } from './choice-list'
import { useText } from './config'
import { derived, effect, onCleanup, type Child } from 'bingox'
import type { IconSource } from './icon'
import ArrowIcon from '@bingox/ui/icons/arrow'
import CheckIcon from '@bingox/ui/icons/check'
import CloseIcon from '@bingox/ui/icons/close'
import LeftIcon from '@bingox/ui/icons/left'
import SearchIcon from '@bingox/ui/icons/search'
import UpIcon from '@bingox/ui/icons/up'
import { IconSlot } from './icon-slot'
import { Button } from './basic'
import { Dialog } from './feedback'
import { onFormReset, updateRadio, useValueModel } from './model'
import type { Option, Model } from './forms'

export function Segmented(
  p: Model<string> & {
    options: (Option & { icon?: IconSource })[]
    label: string
    block?: boolean
    equalWidth?: boolean
    wrap?: boolean
    overflow?: 'truncate' | 'scroll'
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
  },
) {
  const model = useValueModel(p, p.defaultValue ?? p.options.find((o) => !o.disabled)?.value ?? '')
  function available(value: string) {
    if (p.value !== undefined || p.options.some((o) => !o.disabled && o.value === value))
      return value
    return p.options.find((o) => !o.disabled)?.value
  }
  const selected = derived(() => available(model.value))
  function update(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    if (input.value !== selected) updateRadio(input, model, input.value)
  }
  const name = 'bx-segment-' + ++serial
  return (
    <div
      class="bx-segmented"
      role="radiogroup"
      aria-label={p.label}
      data-block={p.block ? '' : undefined}
      data-size={p.size}
      data-equal={p.equalWidth ? '' : undefined}
      data-nowrap={p.wrap === false || (p.wrap == null && (p.equalWidth || p.overflow)) ? '' : undefined}
      data-overflow={p.overflow}
    >
      <ChoiceList each={p.options} by={(item) => item.value}>
        {(o) => (
          <label>
            <input
              type="radio"
              checked={selected === o().value}
              name={name}
              value={o().value}
              disabled={p.disabled || o().disabled}
              onInput={update}
              onChange={update}
              ref={(el) =>
                onFormReset(
                  el,
                  () => {
                    el.defaultChecked = available(model.resetValue) === o().value
                  },
                  model.reset,
                )
              }
            />
            {o().icon && <IconSlot source={o().icon!} size={15} />}
            {p.overflow === 'truncate' ? <span title={o().label}>{o().label}</span> : o().label}
          </label>
        )}
      </ChoiceList>
    </div>
  )
}
let serial = 0
export function Steps(
  p: Model<number> & {
    items: string[]
    vertical?: boolean
    interactive?: boolean
    label?: string
    status?: 'active' | 'error' | 'success'
    dots?: boolean
  },
) {
  let current = p.defaultValue ?? 0
  const index = derived(() => Math.min(p.items.length - 1, Math.max(0, p.value ?? current)))
  return (
    <ol
      class="bx-steps"
      data-status={p.status}
      data-dots={p.dots ? '' : undefined}
      data-vertical={p.vertical ? '' : undefined}
      aria-label={p.label}
    >
      {p.items.map((item, i) => (
        <li data-done={i < index ? '' : undefined} aria-current={index === i ? 'step' : undefined}>
          <span>
            {p.dots ? null : i === index && p.status === 'error' ? (
              <CloseIcon size={14} />
            ) : i < index || (i === index && p.status === 'success') ? (
              <CheckIcon size={14} />
            ) : (
              i + 1
            )}
          </span>
          {p.interactive ? (
            <button
              type="button"
              onClick={() => {
                if (index === i) return
                if (p.value === undefined) current = i
                p.onUpdateValue?.(i)
              }}
            >
              {item}
            </button>
          ) : (
            item
          )}
        </li>
      ))}
    </ol>
  )
}
export function Anchor(p: {
  items: { id: string; label: string }[]
  label?: string
  horizontal?: boolean
  target?: string
  offset?: number
  onChange?: (id: string) => void
}) {
  let active = p.items[0]?.id
  function activate(id: string) {
    if (active === id) return
    active = id
    if (id) p.onChange?.(id)
  }
  const container = () => (p.target ? document.getElementById(p.target) : null)
  function track() {
    const top = container()?.getBoundingClientRect().top ?? 0
    let next = p.items[0]?.id
    for (const entry of p.items) {
      const el = document.getElementById(entry.id)
      if (el && el.getBoundingClientRect().top <= top + (p.offset ?? 0) + 2) next = entry.id
    }
    activate(next)
  }
  effect(() => {
    void p.offset
    void p.items
    void p.target
    const frame = requestAnimationFrame(track)
    const handle = (e: Event) => {
      if (p.target ? e.target === container() : e.target === document) track()
    }
    document.addEventListener('scroll', handle, { passive: true, capture: true })
    onCleanup(() => {
      cancelAnimationFrame(frame)
      document.removeEventListener('scroll', handle, true)
    })
  })
  return (
    <nav class="bx-anchor" data-horizontal={p.horizontal ? '' : undefined} aria-label={p.label}>
      {p.items.map((o) => (
        <a
          href={'#' + o.id}
          aria-current={active === o.id ? 'location' : undefined}
          onClick={(e) => {
            const el = document.getElementById(o.id)
            e.preventDefault()
            if (!el) return
            const box = container()
            if (box?.contains(el)) {
              box.scrollTop +=
                el.getBoundingClientRect().top - box.getBoundingClientRect().top - (p.offset ?? 0)
            } else if (!p.target) {
              el.scrollIntoView({ block: 'start' })
              if (p.offset) window.scrollBy(0, -p.offset)
            } else return
            activate(o.id)
          }}
        >
          {o.label}
        </a>
      ))}
    </nav>
  )
}
export function BackTop(p: {
  label?: string
  target?: string
  threshold?: number
  fixed?: boolean
  smooth?: boolean
}) {
  const local = useText()
  let visible = !p.threshold
  function get() {
    return p.target ? document.getElementById(p.target) : window
  }
  effect(() => {
    const limit = p.threshold ?? 0
    void p.target
    function check() {
      const el = get()
      visible = !!el && (el instanceof HTMLElement ? el.scrollTop : window.scrollY) >= limit
    }
    const timer = requestAnimationFrame(check)
    document.addEventListener('scroll', check, true)
    onCleanup(() => {
      cancelAnimationFrame(timer)
      document.removeEventListener('scroll', check, true)
    })
  })
  return (
    <button
      type="button"
      class="bx-backtop"
      disabled={!visible}
      aria-label={p.label ?? local('回到顶部', 'Back to top')}
      data-fixed={p.fixed ? '' : undefined}
      onClick={() =>
        get()?.scrollTo({
          top: 0,
          behavior:
            p.smooth === false || matchMedia('(prefers-reduced-motion:reduce)').matches
              ? 'instant'
              : 'smooth',
        })
      }
    >
      <UpIcon size={17} />
      {p.label}
    </button>
  )
}
export function Command(p: {
  label: string
  items: string[]
  onSelect: (item: string) => void
  placeholder?: string
  emptyText?: string
  keywords?: Record<string, string[]>
  limit?: number
}) {
  const local = useText()
  let open = false
  let text = ''
  let cursor = 0
  const list = derived(() =>
    p.items
      .filter((item) =>
        [item, ...(p.keywords?.[item] ?? [])].some((v) =>
          v.toLowerCase().includes(text.trim().toLowerCase()),
        ),
      )
      .slice(0, p.limit),
  )
  const active = derived(() => (cursor < list.length ? cursor : 0))
  const ref = {} as { input: HTMLInputElement }
  const id = 'bx-command-' + ++serial
  function choose(i: number) {
    const s = list[i]
    if (s == null) return
    open = false
    p.onSelect(s)
  }
  function keys(e: KeyboardEvent) {
    if (e.isComposing) return
    if (!list.length) {
      if (e.key === 'Enter') e.preventDefault()
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      choose(active)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      cursor = (active + list.length + (e.key === 'ArrowUp' ? -1 : 1)) % list.length
      document.getElementById(id + '-' + active)?.scrollIntoView({ block: 'nearest' })
    }
  }
  return (
    <div class="bx-command">
      <Button
        variant="default"
        icon={SearchIcon}
        onClick={() => {
          text = ''
          cursor = 0
          open = true
          requestAnimationFrame(() => {
            if (open) ref.input.focus()
          })
        }}
      >
        {p.label}
      </Button>
      <Dialog title={p.label} bind:open={open}>
        <span class="bx-input">
          <SearchIcon size={16} />
          <input
            ref={(el) => {
              ref.input = el
            }}
            role="combobox"
            aria-controls={id}
            aria-expanded={open}
            aria-label={p.label}
            aria-activedescendant={list.length ? id + '-' + active : undefined}
            placeholder={p.placeholder ?? p.label}
            value={text}
            onInput={(e) => {
              text = e.currentTarget.value
              cursor = 0
            }}
            onKeyDown={keys}
          />
        </span>
        <div class="bx-command-list" role="listbox" id={id}>
          {list.map((s, i) => (
            <button
              type="button"
              tabindex="-1"
              id={id + '-' + i}
              role="option"
              aria-selected={active === i}
              onPointerMove={() => (cursor = i)}
              onClick={() => choose(i)}
            >
              {s}
              <ArrowIcon size={14} />
            </button>
          ))}
          {!list.length && (
            <span role="status">{p.emptyText ?? local('暂无匹配项', 'No results')}</span>
          )}
        </div>
      </Dialog>
    </div>
  )
}
export function PageHeader(p: {
  title: string
  subtitle?: string
  onBack?: () => void
  backLabel?: string
  children?: Child
}) {
  const local = useText()
  return (
    <header class="bx-page-head">
      {p.onBack && (
        <button type="button" aria-label={p.backLabel ?? local('返回', 'Back')} onClick={p.onBack}>
          <LeftIcon />
        </button>
      )}
      <div>
        <strong>{p.title}</strong>
        {p.subtitle && <small>{p.subtitle}</small>}
      </div>
      {p.children}
    </header>
  )
}
