import { derived, signal, effect, nextTick, onCleanup } from 'bingox'
import { ChoiceList } from './choice-list'
import { useText } from './config'
import { CheckboxGroup } from './fields'
import { Checkbox, type FieldProps, type Model, type Option } from './forms'
import { bindModelReset, compositeEdit, groupRequirements, useValueModel } from './model'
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
  const needsSelection = derived(
    () =>
      !!(p.required || inherited.value) &&
      !p.groups.some((group) => group.options.some((item) => selected.includes(item.value))),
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
  const reached = derived(() => model.value.length >= max)
  const tooFew = derived(() => model.value.length < min)
  const choices = derived(() =>
    reached
      ? p.options.map((o) => (model.value.includes(o.value) ? o : { ...o, disabled: true }))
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
    if (next.length <= max || next.length < model.value.length) model.value = next
  }
  function connect(el: HTMLDivElement) {
    bindModelReset(el, model)
    let active = true
    onCleanup(() => {
      active = false
    })
    effect(() => {
      void p.display
      void choices
      const message = !p.disabled && (tooFew || model.value.length > max) ? notice : ''
      nextTick().then(() => {
        if (!active) return
        const controls = el.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
          'select,input[type=checkbox]',
        )
        let assigned = false
        for (const control of controls) {
          control.setCustomValidity(assigned || control.disabled ? '' : message)
          if (!control.disabled) assigned = true
        }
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
          required={p.required}
          value={model.value}
          onUpdateValue={update}
        />
      ) : (
        <Select
          multiple
          name={p.name}
          label={label}
          options={choices}
          disabled={p.disabled}
          required={p.required}
          searchable={p.searchable}
          placeholder={p.placeholder ?? t('选择角色', 'Select roles')}
          value={model.value}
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
  const options = derived(() => [
    ...(p.all && !p.multiple ? [{ value: '', label: p.all }] : []),
    ...(p.options ?? []),
  ])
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
          loadOptions={p.loadOptions}
          required={p.required}
          disabled={p.disabled}
          onUpdateValue={update}
        />
      )}
    </div>
  )
}
