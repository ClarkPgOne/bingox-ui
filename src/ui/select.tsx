import { choiceWriters, internalEdit, notifyFieldChange, onFormReset, useValueModel } from './model'
import { visibleRange } from './window'
import { useConfig } from './config'
import { derived, effect, nextTick, onCleanup } from 'bingox'
import type { FieldProps, Model, Option } from './forms'
import type { IconSource } from './icon'
import CheckIcon from '@bingox/ui/icons/check'
import CloseIcon from '@bingox/ui/icons/close'
import DownIcon from '@bingox/ui/icons/down'
import { IconSlot } from './icon-slot'
import { attachMenu } from './popup'

export type SelectProps = FieldProps & {
  options?: Option[]
  maxCount?: number
  maxTagCount?: number
  renderTag?: (option: Option) => import('bingox').Child
  allowCreate?: boolean
  onCreate?: (value: string) => void
  size?: 'sm' | 'md' | 'lg'
  renderOption?: (option: Option) => import('bingox').Child
  placeholder?: string
  icon?: IconSource
  searchable?: boolean
  virtual?: boolean
  clearable?: boolean
  loading?: boolean
  loadOptions?: (query: string, signal: AbortSignal) => Promise<Option[]>
  emptyText?: string
  loadingText?: string
  errorText?: string
  clearLabel?: string
} & ((Model<string> & { multiple?: false }) | (Model<string[]> & { multiple: true }))

let sequence = 0

export function Select(p: SelectProps) {
  const id = 'bx-select-' + ++sequence
  const refs = {} as {
    anchor: HTMLElement
    trigger: HTMLButtonElement | HTMLInputElement
    field: HTMLSelectElement
    panel: HTMLElement
  }
  const model = p.multiple
    ? useValueModel(p, p.defaultValue ?? [])
    : useValueModel(
        p,
        p.defaultValue ??
          (p.placeholder || p.loadOptions
            ? ''
            : (p.options?.find((o) => !o.disabled)?.value ?? '')),
      )
  const settings = useConfig()
  const zh = derived(() => (settings.locale ?? document.documentElement.lang).startsWith('zh'))
  const clearLabel = derived(() => p.clearLabel ?? (zh ? '清空' : 'Clear'))
  let open = false
  let active = -1
  let keyboard = false
  let query = ''
  let remote: Option[] = []
  let pending = false
  let failed = false
  let prefix = ''
  let typedAt = 0
  const busy = derived(() => pending || !!p.loading)
  const editable = derived(() => !!(p.searchable || p.loadOptions || p.allowCreate))
  let created: Option[] = []
  const source = derived(() => {
    const options = p.loadOptions ? remote : (p.options ?? [])
    return p.allowCreate
      ? [...options, ...created.filter((c) => !options.some((o) => o.value === c.value))]
      : options
  })
  // Empty strings are selectable keys when explicitly present in the option list.
  // Otherwise '' continues to represent the unselected placeholder.
  const hasEmpty = derived(
    () =>
      !p.multiple &&
      (source.some((o) => o.value === '') ||
        !!(p.loadOptions && p.options?.some((o) => o.value === ''))),
  )
  function asArray(v: string | string[]) {
    return Array.isArray(v) ? v : v || hasEmpty ? [v] : []
  }
  const requested = derived(() => asArray(model.value))
  const candidate = derived(() =>
    p.allowCreate &&
    query.trim() &&
    !source.some((o) =>
      [o.label, o.value].some((x) => x.toLowerCase() === query.trim().toLowerCase()),
    )
      ? query.trim()
      : '',
  )
  const limit = derived(() => Math.max(0, p.maxTagCount ?? Infinity))
  const shown = derived(() => {
    if (busy || failed) return []
    const key = query.trim().toLocaleLowerCase()
    const found =
      !key || p.loadOptions
        ? source
        : source.filter((o) => (o.label + ' ' + o.value).toLocaleLowerCase().includes(key))
    const options = candidate ? [...found, { value: candidate, label: '+ ' + candidate }] : found
    return p.multiple && selected.length >= (p.maxCount ?? Infinity)
      ? options.map((o) => (selected.includes(o.value) ? o : { ...o, disabled: true }))
      : options
  })
  let top = 0
  const range = derived(() =>
    p.virtual ? visibleRange(shown.length, top, 264, 34) : { start: 0, end: shown.length },
  )
  const items = derived(() =>
    shown.slice(range.start, range.end).map((opt, index) => ({ opt, i: index + range.start })),
  )
  const enabled = derived(() => shown.map((_, i) => i).filter((i) => !shown[i].disabled))
  // A search response need not include earlier selections. Retain just their labels.
  const retained = new Map<string, Option>()
  const nativeOptions = derived(() => {
    if (!p.loadOptions) return source
    const all = new Map<string, Option>()
    for (const opt of p.options ?? []) all.set(opt.value, opt)
    for (const opt of source) all.set(opt.value, opt)
    for (const key of requested) {
      if (!all.has(key)) all.set(key, retained.get(key) ?? { value: key, label: key })
    }
    return Array.from(all.values())
  })
  const choices = derived(() =>
    [...new Set(requested)]
      .map((key) => nativeOptions.find((o) => o.value === key && !o.disabled))
      .filter((o): o is Option => !!o),
  )
  // Keep labels, limits and both native projections on the same set of keys.
  // A remote result is only one page, so nativeOptions retains prior selections.
  const selected = derived(() => choices.map((option) => option.value))
  const prompt = derived(() => p.placeholder ?? (zh ? '请选择' : 'Select'))
  const description = derived(() =>
    !p.multiple && choices.length ? choices[0].label : choices.length ? '' : prompt,
  )
  effect(() => {
    if (!p.loadOptions) return
    const snapshot = choices
    retained.clear()
    for (const choice of snapshot) retained.set(choice.value, choice)
  })
  effect(() => {
    const load = p.loadOptions
    if (!load || !open) {
      pending = false
      failed = false
      return
    }
    const text = query.trim()
    const request = new AbortController()
    pending = true
    failed = false
    const timer = setTimeout(
      async () => {
        try {
          const rows = await load(text, request.signal)
          if (!request.signal.aborted) remote = rows
        } catch {
          if (!request.signal.aborted) failed = true
        } finally {
          if (!request.signal.aborted) pending = false
        }
      },
      text ? 180 : 0,
    )
    onCleanup(() => {
      clearTimeout(timer)
      request.abort()
    })
  })

  function close() {
    open = false
    top = 0
    query = ''
    active = -1
    keyboard = false
  }
  function focus() {
    refs.trigger.focus({ preventScroll: true })
  }
  function highlight(index: number, byKey = false) {
    active = index
    keyboard = byKey
    if (index < 0) return
    nextTick().then(() => {
      if (open && p.virtual && refs.panel) {
        const box = refs.panel
        const start = index * 34
        if (start < box.scrollTop) box.scrollTop = start
        else if (start + 34 > box.scrollTop + box.clientHeight - 8)
          box.scrollTop = start + 42 - box.clientHeight
        top = box.scrollTop
      }
      if (open) document.getElementById(id + '-' + index)?.scrollIntoView({ block: 'nearest' })
    })
  }
  function show() {
    if (p.disabled) return
    focus()
    open = true
  }
  effect(() => {
    if (p.disabled) close()
    else if (open) {
      const first = enabled.find((i) => selected.includes(shown[i].value))
      highlight(first ?? enabled[0] ?? -1)
    }
  })

  // Keep the form field mounted for native validation, FormData and reset().
  // A virtual select needs only the selected native options for FormData.
  function syncVirtual(field: HTMLSelectElement, keys: string[]) {
    const options: HTMLOptionElement[] = []
    for (const key of keys) {
      const item = nativeOptions.find((o) => o.value === key)
      if (!item) continue
      const option = new Option(item.label, key, false, true)
      option.disabled = !!item.disabled
      options.push(option)
    }
    field.replaceChildren(...options)
  }
  function syncField() {
    const field = refs.field
    if (!field?.isConnected) return
    if (p.virtual) return syncVirtual(field, selected)
    if (!p.multiple) field.value = selected[0] ?? ''
    else for (const opt of field.options) opt.selected = selected.includes(opt.value)
  }
  function field(el: HTMLSelectElement) {
    refs.field = el
    effect(() => {
      if (!p.virtual) return
      choiceWriters.set(el, (keys) => {
        if (p.disabled || keys.length > (p.multiple ? (p.maxCount ?? Infinity) : 1)) return
        if (!p.multiple && keys[0] === '' && !hasEmpty) keys = []
        if (!keys.every((key) => nativeOptions.some((o) => o.value === key && !o.disabled))) return
        if (keys.length === selected.length && keys.every((key) => selected.includes(key))) return
        const previous = model.value
        model.value = p.multiple ? keys : (keys[0] ?? '')
        notifyFieldChange(el, model, previous)
      })
      onCleanup(() => choiceWriters.delete(el))
    })
    onFormReset(
      el,
      () => {
        const defaults = asArray(model.resetValue)
        for (const opt of el.options)
          opt.defaultSelected = defaults.length ? defaults.includes(opt.value) : opt.value === ''
      },
      () => {
        close()
        model.reset()
        syncField()
      },
    )
  }
  function update() {
    const control = refs.field
    // A rejected input has already restored the native projection before change.
    let next: string | string[]
    if (p.multiple) {
      const keys = Array.from(control.selectedOptions, (option) => option.value)
      if (keys.length === selected.length && keys.every((key) => selected.includes(key))) return
      next = [
        ...selected.filter((key) => keys.includes(key)),
        ...keys.filter((key) => !selected.includes(key)),
      ]
    } else {
      if (control.value === (selected[0] ?? '')) return
      next = control.value
    }
    try {
      model.value = next
    } finally {
      // Reconcile before the event reaches Form, including refused changes.
      syncField()
    }
  }
  effect(() => {
    // Resync after options mount, even if the controlled selection is unchanged.
    void nativeOptions
    void selected
    if (p.virtual && refs.field?.isConnected) syncField()
    else nextTick().then(syncField)
  })
  function commit(values: string[]) {
    if (p.disabled) return
    const el = refs.field
    if (p.virtual) syncVirtual(el, values)
    const valuesSet = new Set(values)
    for (const opt of el.options) opt.selected = valuesSet.has(opt.value)
    if (!p.multiple && !values.length) el.value = ''
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }
  function choose(index: number) {
    if (p.disabled || !enabled.includes(index)) return
    const key = shown[index].value
    if (candidate && key === candidate) {
      created = [...created, { label: key, value: key }]
      p.onCreate?.(key)
      if (!p.virtual && !Array.from(refs.field.options).some((o) => o.value === key)) {
        const tmp = new Option(key, key)
        refs.field.add(tmp)
        nextTick().then(() => {
          tmp.remove()
          syncField()
        })
      }
    }
    focus()
    if (p.multiple) {
      commit(
        selected.includes(key) ? selected.filter((value) => value !== key) : [...selected, key],
      )
      query = ''
      nextTick().then(() => {
        if (open && enabled.includes(index)) highlight(index, true)
      })
    } else {
      close()
      if (key !== selected[0]) commit([key])
    }
  }
  function keydown(e: KeyboardEvent) {
    if (e.isComposing || e.ctrlKey || e.metaKey || p.disabled) return
    if (e.key === 'Tab') {
      close()
      return
    }
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      e.stopPropagation()
      close()
      return
    }
    if (e.key === 'Backspace' && !query && p.multiple && selected.length) {
      e.preventDefault()
      commit(selected.slice(0, -1))
    } else if (e.key === 'Enter' || (!editable && e.key === ' ')) {
      e.preventDefault()
      if (open) choose(active)
      else show()
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      if (editable && !open && ['Home', 'End'].includes(e.key)) return
      e.preventDefault()
      const wasOpen = open
      if (!open) show()
      if (!enabled.length) return
      if (e.key === 'Home') highlight(enabled[0], true)
      else if (e.key === 'End') highlight(enabled[enabled.length - 1], true)
      else if (wasOpen) {
        const next = enabled.indexOf(active) + (e.key === 'ArrowDown' ? 1 : -1)
        highlight(enabled[(next + enabled.length) % enabled.length], true)
      }
    } else if (!editable && e.key.length === 1 && !e.altKey) {
      const now = Date.now()
      prefix = (now - typedAt < 600 ? prefix : '') + e.key.toLowerCase()
      typedAt = now
      const match = enabled.find((i) => shown[i].label.toLowerCase().startsWith(prefix))
      if (match !== undefined) {
        if (open) highlight(match, true)
        else choose(match)
      }
    }
  }
  return (
    <span class="bx-select" data-size={p.size}>
      <select
        ref={field}
        tabindex="-1"
        aria-hidden="true"
        name={p.name}
        multiple={p.multiple}
        required={p.required}
        disabled={p.disabled}
        onFocus={focus}
        onInput={update}
        onChange={update}
      >
        {!p.virtual && !p.multiple && !hasEmpty && (
          <option value="" disabled>
            {prompt}
          </option>
        )}
        {!p.virtual &&
          nativeOptions.map((opt) => (
            <option
              value={opt.value}
              disabled={opt.disabled}
              selected={selected.includes(opt.value)}
            >
              {opt.label}
            </option>
          ))}
      </select>
      <span
        class="bx-select-field"
        ref={(el) => {
          refs.anchor = el
        }}
        data-open={open ? '' : undefined}
        data-disabled={p.disabled ? '' : undefined}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            if (open) close()
            else show()
          }
        }}
      >
        {p.icon && <IconSlot source={p.icon} size={16} />}
        {p.multiple &&
          choices.slice(0, limit).map((opt) => (
            <span class="bx-select-chip">
              <span title={p.renderTag ? undefined : opt.label}>
                {p.renderTag ? p.renderTag(opt) : opt.label}
              </span>
              <button
                type="button"
                disabled={p.disabled}
                aria-label={clearLabel + ' ' + opt.label}
                onClick={() => {
                  commit(selected.filter((key) => key !== opt.value))
                  focus()
                }}
              >
                <CloseIcon size={13} />
              </button>
            </span>
          ))}
        {p.multiple && choices.length > limit && (
          <span
            class="bx-select-chip"
            title={choices
              .slice(limit)
              .map((o) => o.label)
              .join(', ')}
          >
            +{choices.length - limit}
          </span>
        )}
        {editable ? (
          <input
            ref={(el) => {
              refs.trigger = el
            }}
            class="bx-select-trigger bx-select-search"
            type="text"
            role="combobox"
            aria-autocomplete="list"
            autocomplete="off"
            aria-label={p.label ?? prompt}
            aria-required={p.required}
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            aria-activedescendant={open && active >= 0 ? id + '-' + active : undefined}
            disabled={p.disabled}
            onKeyDown={keydown}
            onClick={show}
            data-filled={choices.length ? '' : undefined}
            value={query}
            placeholder={description}
            title={choices.length && !query ? description : undefined}
            onChange={internalEdit}
            onInput={(e) => {
              internalEdit(e)
              if (e instanceof InputEvent && e.isComposing) return
              query = e.currentTarget.value
              show()
            }}
            onCompositionEnd={(e: CompositionEvent) => {
              query = (e.target as HTMLInputElement).value
              show()
            }}
          />
        ) : (
          <button
            ref={(el) => {
              refs.trigger = el
            }}
            type="button"
            class="bx-select-trigger"
            role="combobox"
            aria-label={p.label ?? prompt}
            aria-required={p.required}
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            aria-activedescendant={open && active >= 0 ? id + '-' + active : undefined}
            disabled={p.disabled}
            onClick={() => {
              if (open) close()
              else show()
            }}
            onKeyDown={keydown}
          >
            <span
              class={choices.length ? '' : 'bx-select-placeholder'}
              title={choices.length ? description : undefined}
            >
              {description}
            </span>
          </button>
        )}
        {p.clearable &&
          !p.disabled &&
          ((selected.length > 0 && (p.multiple || selected[0] !== '')) || !!query) && (
            <button
              type="button"
              aria-label={clearLabel}
              class="bx-select-clear"
              onClick={() => {
                if (selected.length) commit([])
                close()
                focus()
              }}
            >
              <CloseIcon size={15} />
            </button>
          )}
        <DownIcon size={16} />
      </span>
      {open && (
        <span
          id={id}
          role="listbox"
          aria-label={p.label ?? prompt}
          aria-multiselectable={!!p.multiple}
          aria-busy={busy}
          class="bx-select-panel"
          popover="manual"
          data-virtual={p.virtual ? '' : undefined}
          ref={(el) => {
            refs.panel = el
            attachMenu(el, refs.anchor, close)
          }}
          onScroll={(e: Event) => {
            if (p.virtual) top = (e.currentTarget as HTMLElement).scrollTop
          }}
          onMouseDown={(e: MouseEvent) => e.preventDefault()}
        >
          {!shown.length && (
            <span class="bx-select-empty" role="status">
              {busy && <span class="bx-spinner" />}
              {busy
                ? (p.loadingText ?? (zh ? '正在加载' : 'Loading'))
                : failed
                  ? (p.errorText ?? (zh ? '加载失败，请重新搜索' : 'Failed to load. Search again.'))
                  : (p.emptyText ?? (zh ? '暂无匹配项' : 'No results'))}
            </span>
          )}
          {p.virtual && (
            <span
              aria-hidden="true"
              style={{ display: 'block', height: range.start * 34 + 'px' }}
            />
          )}
          {items.map(({ opt, i }) => (
            <span class="bx-option-row">
              {!p.virtual && opt.group && opt.group !== shown[i - 1]?.group && (
                <span class="bx-option-group">{opt.group}</span>
              )}
              <span
                id={id + '-' + i}
                role="option"
                aria-setsize={shown.length}
                aria-posinset={i + 1}
                aria-selected={selected.includes(opt.value)}
                aria-disabled={!!opt.disabled}
                data-active={active === i ? (keyboard ? 'keyboard' : '') : undefined}
                onPointerMove={() => {
                  if (!opt.disabled) {
                    keyboard = false
                    active = i
                  }
                }}
                onClick={() => choose(i)}
              >
                <span title={p.virtual && !p.renderOption ? opt.label : undefined}>
                  {p.virtual && opt.group ? opt.group + ' / ' : ''}
                  {p.renderOption ? p.renderOption(opt) : opt.label}
                </span>
                {selected.includes(opt.value) && <CheckIcon size={16} />}
              </span>
            </span>
          ))}
          {p.virtual && (
            <span
              aria-hidden="true"
              style={{ display: 'block', height: (shown.length - range.end) * 34 + 'px' }}
            />
          )}
        </span>
      )}
    </span>
  )
}
