import { computed, createRoot, effect, flushSync, nextTick, onCleanup, signal } from 'bingox'
import type { Model } from './forms'

// Keep the UI compatible with 1.7. A controlled edit is only a proposal:
// read the prop again after the callback, even when no dependency changed.
export function useValueModel<T>(props: Model<T>, initial: T) {
  const local = signal(initial)
  return {
    get value(): T {
      return props.value ?? local.value
    },
    set value(next: T) {
      if (Object.is(next, this.value)) return
      if (props.value === undefined) local.value = next
      props.onUpdateValue?.(next)
    },
    // The receiver can change independently of the displayed text.
    capture() {
      void props.onUpdateValue
      return {}
    },
    get resetValue(): T {
      return props.value ?? initial
    },
    reset() {
      local.value = initial
    },
  }
}
type ValueModel<T> = ReturnType<typeof useValueModel<T>>

// A user click can run microtasks between reset listeners. Wait for
// cancellation and the native default action before restoring any state.
export function afterFormReset(event: Event, restore: () => void) {
  return new Promise<void>((resolve) => {
    const apply = () => {
      if (!event.defaultPrevented) restore()
      resolve()
    }
    queueMicrotask(() => {
      if (event.eventPhase === Event.NONE) apply()
      else setTimeout(apply, 0)
    })
  })
}

// Both endpoints and the standalone time field submit the displayed precision.
export function timeValue(value: string, seconds?: boolean) {
  const parts = value.split(':')
  return Array.from({ length: seconds ? 3 : 2 }, (_, i) => parts[i] || '00').join(':')
}

// Field can wrap a group supplied as an already created child. Keep the required
// state on the group instead of mutating its first native control.
export const groupRequirements = new WeakMap<Element, { value: boolean }>()

// Some choices are absent from the DOM or temporarily locked by a selection limit.
// These controls accept a whole replacement through their normal model instead.
export const choiceWriters = new WeakMap<Element, (keys: string[], field: HTMLElement) => void>()

// Composite controls can have zero named inputs or replace all of them.
function owner(el: HTMLElement) {
  return el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLTextAreaElement
    ? el.form
    : el.closest('form')
}

// Refs run before insertion. Resolve the form owner once the tree is mounted.
// Native reset applies defaults *after* dispatch, without input/change events.
export function onFormReset(el: HTMLElement, prepare: () => void, restore: () => void) {
  let form: HTMLFormElement | null
  let disposed = false
  function reset(event: Event) {
    if (event.defaultPrevented || owner(el) !== form) return
    prepare()
    afterFormReset(event, () => {
      if (!disposed && owner(el) === form) restore()
    })
  }
  queueMicrotask(() => {
    if (disposed) return
    form = owner(el)
    form?.addEventListener('reset', reset)
  })
  onCleanup(() => {
    disposed = true
    form?.removeEventListener('reset', reset)
  })
}

export function bindModelReset(el: HTMLElement, model: { reset(): void }, clear?: () => void) {
  onFormReset(
    el,
    () => {},
    () => {
      model.reset()
      clear?.()
    },
  )
}

// A proxy input has a native value as well as a rendered model.
// A controlled parent may keep its value without triggering another render.
export function bindInputReset<T>(
  el: HTMLInputElement,
  model: ValueModel<T>,
  display: (value: T) => string,
  clear?: () => void,
) {
  onFormReset(
    el,
    () => {
      if (el.type !== 'password') el.defaultValue = display(model.resetValue)
    },
    () => {
      model.reset()
      el.value = display(model.value)
      clear?.()
    },
  )
}

// A native radio click also unchecks the previous sibling. Reconcile the
// entire group before the input event reaches the form, even on rejection.
export function updateRadio<T extends string | number>(
  input: HTMLInputElement,
  model: ValueModel<T>,
  next: T,
) {
  if (!input.checked || model.value === next) return
  const group = input.closest('[role="radiogroup"]')!
  try {
    model.value = next
  } finally {
    for (const option of group.querySelectorAll<HTMLInputElement>('input[type=radio]'))
      option.checked = option.value === String(model.value)
  }
}

// Buttons and other non-native edits must notify Form only after committed
// controls are rendered, including a change from many values to none.
export function notifyFieldChange(
  el: HTMLElement,
  model: { readonly value: string | string[] },
  previous: string | string[],
) {
  const form = owner(el)
  if (!form) return
  nextTick().then(() => {
    if (!el.isConnected || owner(el) !== form) return
    const next = model.value
    if (
      previous === next ||
      (Array.isArray(previous) &&
        Array.isArray(next) &&
        previous.length === next.length &&
        previous.every((v, i) => v === next[i]))
    )
      return
    const event = new Event('input', { bubbles: true })
    formEdits.set(event, 'commit')
    el.dispatchEvent(event)
  })
}

// Share edit timing with the owning Form without modifying DOM events.
// Nested editors and search boxes do not commit the outer field.
export const formEdits = new WeakMap<Event, 'draft' | 'commit' | 'echo' | 'internal' | 'defer'>()

export function internalEdit(event: Event) {
  formEdits.set(event, 'internal')
}

// A select or checkbox may update sibling inputs in the same render.
export function compositeEdit(event: Event) {
  if (!formEdits.has(event)) formEdits.set(event, 'defer')
}

// Password managers may fill the native value without firing input/change.
// Keep this explicit: observing a getter must never initiate a perpetual poll.
const synchronizers = new WeakMap<Element, () => void>()
export function registerField(el: Element, read: () => void) {
  synchronizers.set(el, read)
  onCleanup(() => synchronizers.delete(el))
}

export function syncForm(form: HTMLFormElement) {
  for (const control of Array.from(form.elements)) {
    if (control.matches(':disabled')) continue
    if ((control as HTMLInputElement).form === form) synchronizers.get(control)?.()
  }
  // A silent edit can change dependent controls before the next render.
  flushSync()
}

// A signal holding an immutable record is invalidated by any sibling edit.
// Only a single, directly observed cell can prove continuity here. Opaque
// sources and dynamic selectors keep the conservative invalidation rule.
// The optional observer slots differ between the 1.7 and 1.9 runtimes.
function textRecord(observer: object) {
  const { firstDep, second, secondDep, rest } = observer as {
    firstDep?: { peek?(): unknown }
    second?: unknown
    secondDep?: unknown
    rest?: unknown[]
  }
  if (!firstDep || second || secondDep || rest?.length) return
  const record = firstDep.peek?.()
  if (!record || typeof record !== 'object') return
  // Don't execute application getters or treat a missing ID as a shared key.
  const id: unknown = Object.getOwnPropertyDescriptor(record, 'id')?.value
  if (typeof id === 'string' || typeof id === 'number' || typeof id === 'bigint')
    return { cell: firstDep, id }
}

export function bindText(
  el: HTMLInputElement | HTMLTextAreaElement,
  model: ValueModel<string>,
  hooks: { password?: () => boolean; onCommit?: () => void; onReset?: () => void } = {},
) {
  let composing = false
  let interrupted = false
  let echo: string | undefined
  const initial =
    el instanceof HTMLTextAreaElement ? el.defaultValue.replace(/\r\n?/g, '\n') : el.defaultValue
  let pending = el.value !== initial
  let rendered = model.value
  function sync() {
    const value = model.value
    if (pending || composing) return
    rendered = value
    if (el.value !== value) el.value = value
  }
  function commit() {
    try {
      model.value = el.value
    } finally {
      sync()
    }
    hooks.onCommit?.()
  }
  function start() {
    pending = false
    composing = true
    interrupted = false
    echo = undefined
  }
  function end(event: Event) {
    pending = false
    composing = false
    const repeated = echo === el.value
    echo = el.value
    formEdits.set(event, interrupted || repeated ? 'echo' : 'commit')
    if (interrupted || repeated) sync()
    else commit()
    interrupted = false
  }
  function input(event: Event) {
    pending = false
    if (composing || (event instanceof InputEvent && event.isComposing)) {
      formEdits.set(event, 'draft')
      return
    }
    // Some keyboards echo the original text even after a parent normalized
    // or rejected it. Consume only that echo, never the next different edit.
    const type = event instanceof InputEvent ? event.inputType : ''
    const repeated =
      echo !== undefined &&
      (echo === el.value || model.value === el.value) &&
      (!type || type === 'insertCompositionText' || type === 'insertFromComposition')
    echo = undefined
    interrupted = false
    formEdits.set(event, repeated ? 'echo' : 'commit')
    if (repeated) sync()
    else commit()
  }
  // Wait until all siblings have claimed their server markup. The edit is
  // a proposal and a newer parent value, input or disposal takes precedence.
  if (pending) {
    // A different row can share both text and listener with this row.
    // Dispose the temporary observer as soon as the proposal settles.
    createRoot((dispose) => {
      const target = computed(model.capture)
      const receiver = target.value
      const owner = computed(() => ({ value: model.value }))
      const before = owner.value
      const original = textRecord(owner)
      queueMicrotask(() => {
        try {
          if (!pending) return
          pending = false
          try {
            if (target.value !== receiver) return
            if (owner.value !== before) {
              const next = textRecord(owner)
              if (
                !original ||
                !next ||
                original.cell !== next.cell ||
                !Object.is(original.id, next.id)
              )
                return
            }
            if (model.value === before.value && el.value !== initial) model.value = el.value
          } finally {
            sync()
          }
        } finally {
          dispose()
        }
      })
    })
  }
  function reconcile(event?: Event) {
    if (composing || pending || el.readOnly) return
    // A parent update queued for this tick wins over stale displayed text.
    if (rendered !== model.value) return sync()
    if (el.value === model.value) return
    echo = undefined
    commit()
    if (event) formEdits.set(event, 'commit')
  }
  registerField(el, reconcile)
  effect(sync)
  el.addEventListener('change', reconcile)
  el.addEventListener('compositionstart', start)
  el.addEventListener('compositionend', end)
  el.addEventListener('input', input)
  onCleanup(() => {
    pending = false
    el.removeEventListener('change', reconcile)
    el.removeEventListener('compositionstart', start)
    el.removeEventListener('compositionend', end)
    el.removeEventListener('input', input)
  })
  onFormReset(
    el,
    () => {
      // Never reflect typed passwords into an HTML attribute.
      if (!hooks.password?.()) el.defaultValue = model.resetValue
    },
    () => {
      interrupted = composing
      composing = false
      echo = undefined
      model.reset()
      sync()
      hooks.onReset?.()
    },
  )
}

export function bindToggle(
  el: HTMLInputElement,
  model: ValueModel<boolean>,
  mixed?: () => boolean,
) {
  function sync() {
    el.checked = model.value
    if (mixed) el.indeterminate = mixed()
  }
  function update() {
    try {
      model.value = el.checked
    } finally {
      sync()
    }
  }
  effect(sync)
  // Native input bubbles before change. Form validation should see the same
  // value in both handlers. The second write is a no-op for an unchanged model.
  el.addEventListener('input', update)
  el.addEventListener('change', update)
  onCleanup(() => {
    el.removeEventListener('input', update)
    el.removeEventListener('change', update)
  })
  onFormReset(
    el,
    () => {
      el.defaultChecked = model.resetValue
    },
    () => {
      model.reset()
      sync()
    },
  )
}
