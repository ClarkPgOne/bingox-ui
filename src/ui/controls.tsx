import { ChoiceList, useButtonChoices } from './choice-list'
import { derived, effect, For, nextTick, onCleanup, signal, type Child } from 'bingox'
import {
  internalEdit,
  groupRequirements,
  useValueModel,
  onFormReset,
  notifyFieldChange,
  bindModelReset,
  bindInputReset,
  timeValue,
} from './model'
import { useText } from './config'
import type { Model, FieldProps } from './forms'
import { Button } from './basic'
import type { IconSource } from './icon'
import CheckIcon from '@bingox/ui/icons/check'
import CloseIcon from '@bingox/ui/icons/close'
import DownIcon from '@bingox/ui/icons/down'
import EditIcon from '@bingox/ui/icons/edit'
import MinusIcon from '@bingox/ui/icons/minus'
import PlusIcon from '@bingox/ui/icons/plus'
import UpIcon from '@bingox/ui/icons/up'
import { IconSlot } from './icon-slot'
import { TimePicker } from './dates'
import { attachMenu } from './popup'

type Size = 'sm' | 'md' | 'lg'
export function InputGroup(p: {
  children: Child
  label: string
  start?: Child
  end?: Child
  vertical?: boolean
  invalid?: boolean
}) {
  return (
    <div
      class="bx-joined"
      role="group"
      aria-label={p.label}
      data-stack={p.vertical ? '' : undefined}
      data-error={p.invalid ? '' : undefined}
    >
      {p.start != null && <span class="bx-addon">{p.start}</span>}
      {p.children}
      {p.end != null && <span class="bx-addon">{p.end}</span>}
    </div>
  )
}

function rove(root: HTMLElement, selector: string) {
  const eligible = () =>
    Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
      (b) => !b.matches(':disabled,[aria-disabled="true"]'),
    )
  function active(node?: HTMLElement) {
    const items = eligible()
    const chosen =
      node && items.includes(node)
        ? node
        : (items.find((b) => b.matches('[aria-pressed=true]')) ?? items[0])
    items.forEach((b) => (b.tabIndex = b === chosen ? 0 : -1))
  }
  const changes = new MutationObserver(() => active(document.activeElement as HTMLElement))
  changes.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['disabled', 'aria-disabled', 'aria-pressed'],
  })
  queueMicrotask(() => {
    if (root.isConnected) active()
  })
  const controller = new AbortController()
  const signal = controller.signal
  root.addEventListener('focusin', (e) => active(e.target as HTMLElement), { signal })
  root.addEventListener(
    'keydown',
    (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const items = eligible(),
        index = items.indexOf(e.target as HTMLElement)
      if (index < 0) return
      const vertical = root.getAttribute('aria-orientation') === 'vertical'
      const rtl = getComputedStyle(root).direction === 'rtl'
      const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
      const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
      const dest =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? items.length - 1
            : e.key === prev
              ? index - 1
              : e.key === next
                ? index + 1
                : null
      if (dest == null) return
      e.preventDefault()
      items[(dest + items.length) % items.length].focus()
    },
    { signal },
  )
  onCleanup(() => {
    changes.disconnect()
    controller.abort()
  })
}

export function Toggle(
  p: Model<boolean> & {
    children?: Child
    label?: string
    icon?: IconSource
    disabled?: boolean
    size?: Size
    outline?: boolean
  },
) {
  const model = useValueModel(p, p.defaultValue ?? false)
  return (
    <button
      class="bx-toggle"
      ref={(el) => bindModelReset(el, model)}
      type="button"
      aria-label={p.label}
      aria-pressed={model.value}
      disabled={p.disabled}
      data-size={p.size}
      data-outline={p.outline ? '' : undefined}
      onClick={() => (model.value = !model.value)}
    >
      {p.icon && <IconSlot source={p.icon} size={16} />}
      {p.children}
    </button>
  )
}
export interface ToggleOption {
  label: string
  value: string
  icon?: IconSource
  disabled?: boolean
}
export function ToggleGroup(
  p: Model<string[]> &
    FieldProps & {
      options: ToggleOption[]
      multiple?: boolean
      vertical?: boolean
      size?: Size
      outline?: boolean
      allowEmpty?: boolean
    },
) {
  const group = useButtonChoices(p, () => !!p.multiple)
  const local = useText()
  function select(value: string) {
    const old = group.selected.value
    const next = old.includes(value)
      ? old.filter((k) => k !== value)
      : p.multiple
        ? [...old, value]
        : [value]
    if (next.length || (!group.required() && p.allowEmpty !== false)) group.update(next)
  }
  return (
    <div
      class="bx-toggles"
      role="group"
      aria-label={p.label ?? local('切换选项', 'Toggle options')}
      aria-orientation={p.vertical ? 'vertical' : 'horizontal'}
      data-outline={p.outline ? '' : undefined}
      ref={(el) => {
        group.connect(el)
        rove(el, 'button')
      }}
    >
      <ChoiceList each={p.options} by={(item) => item.value}>
        {(o) => (
          <Toggle
            size={p.size}
            icon={o().icon}
            disabled={p.disabled || o().disabled}
            value={group.selected.value.includes(o().value)}
            onUpdateValue={() => select(o().value)}
          >
            {o().label}
          </Toggle>
        )}
      </ChoiceList>
      {group.field()}
    </div>
  )
}
export function Toolbar(p: {
  children: Child
  label: string
  vertical?: boolean
  compact?: boolean
  plain?: boolean
}) {
  return (
    <div
      role="toolbar"
      aria-label={p.label}
      class="bx-tools"
      data-compact={p.compact ? '' : undefined}
      data-plain={p.plain ? '' : undefined}
      aria-orientation={p.vertical ? 'vertical' : 'horizontal'}
      ref={(el) => rove(el, 'button:not(.bx-dropdown-panel button),a[href]')}
    >
      {p.children}
    </div>
  )
}
export function VisuallyHidden(p: { children: Child; focusable?: boolean }) {
  return (
    <span class="bx-visually-hidden" data-focusable={p.focusable ? '' : undefined}>
      {p.children}
    </span>
  )
}

export function EditableText(
  p: Model<string> &
    FieldProps & {
      placeholder?: string
      maxLength?: number
      validate?: (value: string) => string
      commitOnBlur?: boolean
      multiline?: boolean
      onCancel?: () => void
    },
) {
  const model = useValueModel(p, p.defaultValue ?? '')
  const t = useText()
  let editing = false,
    draft = '',
    error = ''
  const refs = {} as { box: HTMLElement }
  effect(() => {
    if (p.disabled) {
      editing = false
      draft = ''
      error = ''
    }
  })
  function start() {
    draft = model.value
    error = ''
    editing = true
    nextTick().then(() =>
      refs.box.querySelector<HTMLInputElement>('input:not([type=hidden]),textarea')?.select(),
    )
  }
  function finish(save: boolean, focus = true) {
    if (!editing || p.disabled) return
    if (save) {
      const text = draft.trim()
      error = (p.required && !text ? t('请填写此项', 'Required') : p.validate?.(text)) ?? ''
      if (error) return
      const previous = model.value
      model.value = text
      notifyFieldChange(refs.box, model, previous)
    } else p.onCancel?.()
    editing = false
    if (focus) nextTick().then(() => refs.box.querySelector('button')?.focus())
  }
  return (
    <div
      class="bx-editable"
      ref={(el) => {
        refs.box = el
        bindModelReset(el, model, () => {
          editing = false
          draft = ''
          error = ''
        })
      }}
      onFocusOut={(e: FocusEvent) => {
        if (editing && p.commitOnBlur && !refs.box.contains(e.relatedTarget as Node))
          finish(true, false)
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (!editing || e.isComposing) return
        if (e.key === 'Escape') {
          e.stopPropagation()
          e.preventDefault()
          finish(false)
        }
        if (
          (e.key === 'Enter' &&
            (!p.multiline || e.ctrlKey || e.metaKey) &&
            e.target instanceof HTMLTextAreaElement) ||
          (e.key === 'Enter' && e.target instanceof HTMLInputElement)
        ) {
          e.preventDefault()
          finish(true)
        }
      }}
    >
      {p.name && <input type="hidden" name={p.name} value={model.value} disabled={p.disabled} />}
      {editing ? (
        <div onInput={internalEdit} onChange={internalEdit}>
          {p.multiline ? (
            <textarea
              aria-label={p.label ?? t('内容', 'Text')}
              maxlength={p.maxLength}
              bind:value={draft}
            />
          ) : (
            <input
              aria-label={p.label ?? t('内容', 'Text')}
              maxlength={p.maxLength}
              bind:value={draft}
            />
          )}
          <Button icon={CheckIcon} size="sm" label={t('保存', 'Save')} onClick={() => finish(true)} />
          <Button
            icon={CloseIcon}
            variant="text"
            size="sm"
            label={t('取消', 'Cancel')}
            onClick={() => finish(false)}
          />
        </div>
      ) : (
        <button
          class="bx-edit-trigger"
          type="button"
          disabled={p.disabled}
          aria-label={p.label}
          onClick={start}
        >
          {model.value || p.placeholder || t('点击编辑', 'Edit')}
          <EditIcon size={14} />
        </button>
      )}
      {editing && error && <small role="alert">{error}</small>}
    </div>
  )
}

export function TimeRangePicker(
  p: Model<[string, string]> &
    FieldProps & {
      seconds?: boolean
      minuteStep?: number
      allowOvernight?: boolean
      separator?: string
      hour12?: boolean
      disabledHour?: (hour: number) => boolean
    },
) {
  const m = useValueModel<[string, string]>(p, p.defaultValue ?? ['09:00', '18:00'])
  const t = useText()
  const start = derived(() => timeValue(m.value[0], p.seconds))
  const end = derived(() => timeValue(m.value[1], p.seconds))
  const invalid = derived(() => !p.allowOvernight && start > end)
  const msg = derived(() => (invalid ? t('结束时间不能早于开始时间', 'End must follow start') : ''))
  const refs = {} as { input: HTMLInputElement }
  effect(() => {
    const s = msg
    queueMicrotask(() => refs.input?.setCustomValidity(s))
  })
  return (
    <div class="bx-time-range" role="group" aria-label={p.label ?? t('时间范围', 'Time range')}>
      <TimePicker
        hour12={p.hour12}
        disabledHour={p.disabledHour}
        label={t('开始', 'Start')}
        disabled={p.disabled}
        minuteStep={p.minuteStep}
        seconds={p.seconds}
        value={start}
        onUpdateValue={(v) => (m.value = [v, end])}
      />
      <span aria-hidden="true">{p.separator ?? '–'}</span>
      <TimePicker
        hour12={p.hour12}
        disabledHour={p.disabledHour}
        label={t('结束', 'End')}
        disabled={p.disabled}
        minuteStep={p.minuteStep}
        seconds={p.seconds}
        value={end}
        onUpdateValue={(v) => (m.value = [start, v])}
      />
      <input
        class="bx-proxy"
        ref={(el) => {
          refs.input = el
          bindInputReset(el, m, (v) => timeValue(v[0], p.seconds))
        }}
        tabindex="-1"
        aria-label={p.label ?? t('开始', 'Start')}
        name={p.name}
        value={start}
        disabled={p.disabled}
        onFocus={(e) =>
          e.currentTarget.parentElement?.querySelector<HTMLElement>('[role=combobox]')?.focus()
        }
      />
      <input type="hidden" name={p.name} value={end} disabled={p.disabled} />
      {msg && <small role="alert">{msg}</small>}
    </div>
  )
}

type NavLink = { label: string; href: string; description?: string; icon?: IconSource }
export function NavigationMenu(p: {
  label?: string
  items: { label: string; href?: string; links?: NavLink[]; disabled?: boolean }[]
  columns?: 1 | 2
  active?: string
  vertical?: boolean
  onNavigate?: (href: string) => void
}) {
  const t = useText()
  let index = -1
  const refs = {} as { root: HTMLElement; trigger: HTMLButtonElement }
  function close(focus = false) {
    index = -1
    if (focus) refs.trigger?.focus()
  }
  effect(() => {
    if (index < 0) return
    const item = p.items[index]
    if (!item?.links?.length || item.disabled || item.href) close()
    else {
      const anchor = refs.trigger
      nextTick().then(() => {
        if (anchor === refs.trigger && !anchor.isConnected) close()
      })
    }
  })
  function show(el: HTMLButtonElement, i: number, focus = false) {
    refs.trigger = el
    index = i
    if (focus)
      nextTick().then(() => refs.root.querySelector<HTMLElement>('.bx-nav-links a')?.focus())
  }
  function go(href: string) {
    close()
    p.onNavigate?.(href)
  }
  return (
    <nav
      class="bx-navmenu"
      aria-label={p.label ?? t('网站导航', 'Navigation')}
      data-vertical={p.vertical ? '' : undefined}
      ref={(el) => {
        refs.root = el
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Escape' && index !== -1) {
          e.preventDefault()
          e.stopPropagation()
          close(true)
          return
        }
        const target = e.target as HTMLElement
        const inner = target.closest('.bx-nav-links')
        if (
          !inner &&
          e.key === (p.vertical ? 'ArrowRight' : 'ArrowDown') &&
          target instanceof HTMLButtonElement
        ) {
          e.preventDefault()
          show(target, Number(target.dataset.at), true)
          return
        }
        const a = Array.from(
          (inner ?? refs.root).querySelectorAll<HTMLElement>(
            inner ? 'a' : ':scope > button:enabled,:scope > a',
          ),
        )
        const n = a.indexOf(target)
        if (n < 0) return
        const vertical = inner || p.vertical
        const next = vertical ? 'ArrowDown' : 'ArrowRight'
        const prev = vertical ? 'ArrowUp' : 'ArrowLeft'
        const dest =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? a.length - 1
              : e.key === next || (inner && e.key === 'ArrowRight')
                ? n + 1
                : e.key === prev || (inner && e.key === 'ArrowLeft')
                  ? n - 1
                  : null
        if (dest != null) {
          e.preventDefault()
          a[(dest + a.length) % a.length].focus()
        }
      }}
    >
      {p.items.map((o, i) =>
        o.href && !o.disabled ? (
          <a
            href={o.href}
            aria-current={o.href === p.active ? 'page' : undefined}
            onClick={() => go(o.href!)}
          >
            {o.label}
          </a>
        ) : (
          <button
            type="button"
            disabled={o.disabled || !o.links?.length}
            data-at={i}
            aria-expanded={index === i}
            onClick={(e) => (index === i ? close() : show(e.currentTarget, i))}
          >
            {o.label}
            <DownIcon size={13} />
          </button>
        ),
      )}
      {index >= 0 && (
        <div
          class="bx-float bx-nav-links"
          data-columns={p.columns}
          popover="manual"
          ref={(el) =>
            attachMenu(el, refs.trigger, () => close(), p.columns === 2 ? 416 : 242, 320)
          }
        >
          {p.items[index]?.links?.map((link) => (
            <a
              href={link.href}
              aria-current={link.href === p.active ? 'page' : undefined}
              onClick={() => go(link.href)}
            >
              {link.icon && <IconSlot source={link.icon} size={16} />}
              <span>
                {link.label}
                {link.description && <small>{link.description}</small>}
              </span>
            </a>
          ))}
        </div>
      )}
    </nav>
  )
}

type Row = { id: number; text: string }
export function FormList(
  p: Model<string[]> &
    FieldProps & {
      min?: number
      max?: number
      addLabel?: string
      placeholder?: string
      reorder?: boolean
      validateItem?: (value: string, index: number) => string
    },
) {
  const t = useText(),
    m = useValueModel<string[]>(p, p.defaultValue ?? [''])
  const refs = { id: 0 } as { id: number; box: HTMLDivElement; input: HTMLInputElement }
  const inherited = signal(false)
  const required = derived(() => !!(p.required || inherited.value))
  let rows: Row[] = m.value.map((text) => ({ id: ++refs.id, text }))
  effect(() => {
    const current = m.value
    if (current.length !== rows.length || rows.some((r, i) => r.text !== current[i]))
      rows = current.map((text, i) => ({ id: rows[i]?.id ?? ++refs.id, text }))
  })
  const rowInputs = () => refs.box.querySelectorAll<HTMLInputElement>('input:not([type=hidden])')
  function commit(next: Row[], focus?: number) {
    const previous = m.value
    m.value = next.map((r) => r.text)
    if (next.length === m.value.length && next.every((r, i) => r.text === m.value[i])) rows = next
    // Typing already bubbles a native input event. Only structural edits move focus.
    if (focus != null) {
      notifyFieldChange(refs.input, m, previous)
      nextTick().then(() => {
        const next = rowInputs()[focus] ?? refs.box.querySelector<HTMLButtonElement>(':scope > button')
        next?.focus()
      })
    }
  }
  return (
    <div
      class="bx-formlist"
      role="group"
      aria-label={p.label ?? t('列表', 'List')}
      ref={(el) => {
        refs.box = el
        groupRequirements.set(el, inherited)
      }}
    >
      {required && !rows.length && !p.disabled && (
        <select class="bx-visually-hidden" tabindex="-1" aria-label={p.label} required />
      )}
      <input
        type="hidden"
        ref={(el) => {
          refs.input = el
          onFormReset(
            el,
            () => {
              // Unchanged and controlled rows may receive no render after native reset.
              const values = m.resetValue
              rowInputs().forEach((input, i) => {
                input.defaultValue = values[i] ?? ''
              })
            },
            m.reset,
          )
        }}
      />
      <For each={rows} by={(row) => row.id}>
        {(read, at) => (
          <div>
            <input
              name={p.name}
              disabled={p.disabled}
              value={read().text}
              required={required}
              placeholder={p.placeholder}
              aria-label={(p.label ?? t('项目', 'Item')) + ' ' + (at() + 1)}
              ref={(el) =>
                effect(() => {
                  el.setCustomValidity(p.validateItem?.(read().text, at()) ?? '')
                })
              }
              onInput={(e) => {
                const text = e.currentTarget.value
                commit(rows.map((r) => (r.id === read().id ? { ...r, text } : r)))
                e.currentTarget.value = m.value[at()] ?? ''
              }}
            />
            {p.reorder && (
              <Button
                size="sm"
                icon={UpIcon}
                variant="text"
                label={t('上移', 'Move up')}
                disabled={p.disabled || at() === 0}
                onClick={() => {
                  const next = rows.slice()
                  const i = at()
                  next.splice(i - 1, 0, ...next.splice(i, 1))
                  commit(next, i - 1)
                }}
              />
            )}
            <Button
              size="sm"
              icon={MinusIcon}
              label={t('移除', 'Remove')}
              variant="text"
              disabled={p.disabled || rows.length <= (p.min ?? 0)}
              onClick={() =>
                commit(
                  rows.filter((r) => r.id !== read().id),
                  Math.max(0, at() - 1),
                )
              }
            />
          </div>
        )}
      </For>
      <Button
        size="sm"
        variant="outline"
        icon={PlusIcon}
        disabled={p.disabled || rows.length >= (p.max ?? Infinity)}
        onClick={() => commit([...rows, { id: ++refs.id, text: '' }], rows.length)}
      >
        {p.addLabel ?? t('添加一行', 'Add row')}
      </Button>
    </div>
  )
}
