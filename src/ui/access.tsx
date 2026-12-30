import { derived, signal, effect, nextTick, onCleanup } from 'bingox'
import { ChoiceList } from './choice-list'
import { useText } from './config'
import { CheckboxGroup } from './fields'
import { Checkbox, type FieldProps, type Model, type Option } from './forms'
import {
  bindModelReset,
  choiceWriters,
  compositeEdit,
  groupRequirements,
  notifyFieldChange,
  useValueModel,
} from './model'
import { Select, type SelectProps } from './select'

export interface PermissionGroup {
  key: string
  label: string
  options: Option[]
}

/** A module and its individual actions. Parent toggles never modify locked keys. */
export function PermissionTree(p: Model<string[]> & FieldProps & { groups: PermissionGroup[] }) {
  const model = useValueModel<string[]>(p, p.defaultValue ?? [])
  const inherited = signal(false)
  const selected = derived(() => model.value)
  const hasEnabled = derived(() => p.groups.some((group) => keys(group).length > 0))
  const needsSelection = derived(
    () => !!(p.required || inherited.value) && !p.groups.some((group) => count(group) > 0),
  )
  function keys(group: PermissionGroup) {
    return group.options.filter((item) => !item.disabled).map((item) => item.value)
  }
  function count(group: PermissionGroup) {
    return keys(group).filter((key) => selected.includes(key)).length
  }
  function toggle(values: string[], checked: boolean) {
    model.value = checked
      ? [...new Set([...selected, ...values])]
      : selected.filter((key) => !values.includes(key))
  }
  return (
    <div
      class="bx-checks bx-permissions"
      role="group"
      aria-label={p.label}
      onInput={compositeEdit}
      ref={(el) => {
        groupRequirements.set(el, inherited)
        bindModelReset(el, model)
      }}
    >
      {needsSelection && !hasEnabled && !p.disabled && (
        <select class="bx-visually-hidden" tabindex="-1" aria-label={p.label} required />
      )}
      <ChoiceList each={p.groups} by={(g) => g.key}>
        {(group) => (
          <div role="group" aria-label={group().label}>
            <Checkbox
              disabled={p.disabled || !keys(group()).length}
              value={count(group()) > 0 && count(group()) === keys(group()).length}
              indeterminate={count(group()) > 0 && count(group()) < keys(group()).length}
              onUpdateValue={(checked) => toggle(keys(group()), checked)}
            >
              {group().label}
            </Checkbox>
            <div class="bx-checks">
              <ChoiceList each={group().options} by={(item) => item.value}>
                {(item) => (
                  <Checkbox
                    name={p.name}
                    inputValue={item().value}
                    disabled={p.disabled || item().disabled}
                    required={needsSelection}
                    value={selected.includes(item().value)}
                    onUpdateValue={(checked) => toggle([item().value], checked)}
                  >
                    {item().label}
                  </Checkbox>
                )}
              </ChoiceList>
            </div>
          </div>
        )}
      </ChoiceList>
    </div>
  )
}

export function RolePicker(
  p: Model<string[]> &
    FieldProps & {
      options: Option[]
      display?: 'select' | 'checkbox'
      searchable?: boolean
      placeholder?: string
      minCount?: number
      maxCount?: number
    },
) {
  const t = useText()
  const model = useValueModel<string[]>(p, p.defaultValue ?? [])
  const label = derived(() => p.label ?? t('角色', 'Roles'))
  const min = derived(() => Math.max(0, Math.floor(p.minCount ?? 0)))
  const max = derived(() => Math.max(min, Math.floor(p.maxCount ?? Infinity)))
  // Only keys that can enter FormData count towards the limits. Do not mutate
  // the parent's model when the options change or a default becomes unavailable.
  const available = derived(() => new Set(p.options.filter((o) => !o.disabled).map((o) => o.value)))
  const selected = derived(() => [...new Set(model.value)].filter((key) => available.has(key)))
  const reached = derived(() => selected.length >= max)
  const tooFew = derived(() => selected.length < min)
  const choices = derived(() =>
    reached
      ? p.options.map((o) => (selected.includes(o.value) ? o : { ...o, disabled: true }))
      : p.options,
  )
  const notice = derived(() =>
    tooFew
      ? t(
          '至少选择 ' + min + ' 个角色',
          'Select at least ' + min + (min === 1 ? ' role' : ' roles'),
        )
      : t('最多选择 ' + max + ' 个角色', 'Role limit: ' + max),
  )
  function update(next: string[]) {
    if (!p.disabled && (next.length <= max || next.length < selected.length)) model.value = next
  }
  function connect(el: HTMLDivElement) {
    bindModelReset(el, model)
    choiceWriters.set(el, (keys, field) => {
      if (keys.length > max || !keys.every((key) => available.has(key))) return
      const previous = model.value
      if (keys.length === previous.length && keys.every((key) => previous.includes(key))) return
      update(keys)
      notifyFieldChange(field, model, previous)
    })
    onCleanup(() => choiceWriters.delete(el))
    const validity = {} as { field?: HTMLInputElement | HTMLSelectElement }
    effect(() => {
      void p.display
      void choices
      const message = !p.disabled && (tooFew || selected.length > max) ? notice : ''
      function syncValidity() {
        const field = message
          ? el.querySelector<HTMLInputElement | HTMLSelectElement>(
              'select:enabled,input[type=checkbox]:enabled',
            )
          : null
        if (field !== validity.field) validity.field?.setCustomValidity('')
        field?.setCustomValidity(message)
        validity.field = field ?? undefined
      }
      // setValues() can be followed immediately by requestSubmit(). Recheck
      // after mounting if a change of options also replaced the native inputs.
      syncValidity()
      if (!message) return
      let active = true
      onCleanup(() => {
        active = false
      })
      nextTick().then(() => {
        if (active) syncValidity()
      })
    })
  }
  return (
    <div class="bx-role-picker" ref={connect}>
      {p.display === 'checkbox' ? (
        <CheckboxGroup
          name={p.name}
          label={label}
          options={choices}
          disabled={p.disabled}
          required={p.required || min > 0}
          value={selected}
          onUpdateValue={update}
        />
      ) : (
        <Select
          multiple
          name={p.name}
          label={label}
          options={choices}
          disabled={p.disabled}
          required={p.required || min > 0}
          searchable={p.searchable}
          placeholder={p.placeholder ?? t('选择角色', 'Select roles')}
          value={selected}
          onUpdateValue={update}
        />
      )}
      {(reached || tooFew) && (
        <small class="bx-role-limit" role="status">
          {notice}
        </small>
      )}
    </div>
  )
}

export function UserPicker(
  p: FieldProps & {
    options?: Option[]
    all?: string
    searchable?: boolean
    loadOptions?: SelectProps['loadOptions']
    placeholder?: string
    emptyText?: string
  } & ((Model<string> & { multiple?: false }) | (Model<string[]> & { multiple: true })),
) {
  const t = useText()
  const label = derived(() => p.label ?? t('用户', 'Users'))
  function withAll(rows: Option[]) {
    if (!p.all || p.multiple) return rows
    return [{ value: '', label: p.all }, ...rows.filter((o) => o.value !== '')]
  }
  const options = derived(() => withAll(p.options ?? []))
  const loader = derived(() => {
    const load = p.loadOptions
    if (!load || !p.all || p.multiple) return load
    return async (query: string, signal: AbortSignal) => {
      const rows = await load(query, signal)
      return query ? rows : withAll(rows)
    }
  })
  const model = useValueModel<string | string[]>(
    p as Model<string | string[]>,
    p.defaultValue ?? (p.multiple ? [] : ''),
  )
  function update(v: string | string[]) {
    model.value = v
  }
  return (
    <div class="bx-user-picker" ref={(el) => bindModelReset(el, model)}>
      {p.multiple ? (
        <Select
          multiple
          name={p.name}
          label={label}
          options={options}
          value={model.value as string[]}
          emptyText={p.emptyText}
          placeholder={p.placeholder}
          searchable={p.searchable ?? true}
          loadOptions={p.loadOptions}
          required={p.required}
          disabled={p.disabled}
          onUpdateValue={update}
        />
      ) : (
        <Select
          name={p.name}
          label={label}
          options={options}
          value={model.value as string}
          emptyText={p.emptyText}
          placeholder={p.placeholder}
          searchable={p.searchable ?? true}
          loadOptions={loader}
          required={p.required}
          disabled={p.disabled}
          onUpdateValue={update}
        />
      )}
    </div>
  )
}
