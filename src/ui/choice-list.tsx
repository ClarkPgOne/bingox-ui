import { derived, For, type ForProps } from 'bingox'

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
