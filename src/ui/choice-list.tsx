import { computed, derived, For, signal, type ForProps } from 'bingox'
import type { FieldProps, Model } from './forms'
import {
  bindModelReset,
  choiceWriters,
  groupRequirements,
  notifyFieldChange,
  useValueModel,
} from './model'

// Refresh labels and disabled states in place when a form recreates its options.
// A repeated value (or a tree label used as its value) still needs a distinct row.
export function ChoiceList<T>(p: {
  each: readonly T[]
  by: (item: T) => string
  children: ForProps<T>['children']
}) {
  const rows = derived(() => {
    const counts = new Map<string, number>()
    return p.each.map((item) => {
      const value = p.by(item)
      const occurrence = counts.get(value) ?? 0
      counts.set(value, occurrence + 1)
      return { id: occurrence + '/' + value, item }
    })
  })
  return (
    <For each={rows} by={(row) => row.id}>
      {(row, index) => p.children(() => row().item, index)}
    </For>
  )
}

// Button-based groups have no successful native controls of their own. Project
// the model onto the current choices without rewriting a controlled parent.
export function useButtonChoices(
  p: Model<string[]> & FieldProps & { options: { value: string; disabled?: boolean }[] },
  multiple: () => boolean,
) {
  const model = useValueModel<string[]>(p, p.defaultValue ?? [])
  const inherited = signal(false)
  const enabled = computed(() => new Set(p.options.filter((o) => !o.disabled).map((o) => o.value)))
  function project(values: string[]) {
    const keys = [...new Set(values)].filter((key) => enabled.value.has(key))
    return multiple() ? keys : keys.slice(0, 1)
  }
  const selected = computed(() => project(model.value))
  const required = () => !!(p.required || inherited.value)
  const refs = {} as { field: HTMLSelectElement }
  function update(keys: string[]) {
    if (p.disabled) return
    const previous = selected.value
    const next = project(keys)
    if (keys.length && !next.length) return
    if (next.length === previous.length && next.every((v, i) => v === previous[i])) return
    model.value = next
    notifyFieldChange(refs.field, selected, previous)
  }
  function connect(el: HTMLElement) {
    groupRequirements.set(el, inherited)
    bindModelReset(el, model)
  }
  function field() {
    return (
      <select
        class="bx-visually-hidden"
        multiple
        tabindex="-1"
        aria-hidden="true"
        aria-label={p.label}
        name={p.name}
        disabled={p.disabled}
        required={required()}
        ref={(el) => {
          refs.field = el
          choiceWriters.set(el, update)
        }}
      >
        {selected.value.map((key) => (
          <option
            value={key}
            selected
            ref={(el) => {
              el.defaultSelected = true
            }}
          >
            {key}
          </option>
        ))}
      </select>
    )
  }
  return { selected, required, connect, field, update }
}
