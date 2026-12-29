import { effect, onCleanup, signal } from 'bingox'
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
    get resetValue(): T {
      return props.value ?? initial
    },
    reset() {
      local.value = initial
    },
  }
}
type ValueModel<T> = ReturnType<typeof useValueModel<T>>

// Field can wrap a group supplied as an already created child. Keep the required
// state on the group instead of mutating its first native control.
export const groupRequirements = new WeakMap<Element, { value: boolean }>()

// Refs run before insertion. Resolve the form owner once the tree is mounted.
// Native reset applies defaults *after* dispatch, without input/change events.
export function onFormReset(
  el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLDivElement,
  prepare: () => void,
  restore: () => void,
) {
  const owner = () => ('form' in el ? el.form : el.closest('form'))
  let form: HTMLFormElement | null
  let disposed = false
  function reset(event: Event) {
    if (event.defaultPrevented || owner() !== form) return
    prepare()
    const apply = () => {
      if (!disposed && !event.defaultPrevented && owner() === form) restore()
    }
    queueMicrotask(() => {
      // A user click can run microtasks between reset listeners. Wait for
      // cancellation and the native default action before restoring the model.
      if (event.eventPhase === Event.NONE) apply()
      else setTimeout(apply, 0)
    })
  }
  queueMicrotask(() => {
    if (disposed) return
    form = owner()
    form?.addEventListener('reset', reset)
  })
  onCleanup(() => {
    disposed = true
    form?.removeEventListener('reset', reset)
  })
}

// Let a bubbling Form event see the same IME decision as its text control.
// Weak keys keep this scoped to the dispatch without retaining DOM nodes.
export const textEdits = new WeakMap<Event, 'draft' | 'commit' | 'echo'>()

export function bindText(
  el: HTMLInputElement | HTMLTextAreaElement,
  model: ValueModel<string>,
  password?: () => boolean,
) {
  let composing = false
  let interrupted = false
  let echo: string | undefined
  function sync() {
    const value = model.value
    if (!composing && el.value !== value) el.value = value
  }
  function commit() {
    try {
      model.value = el.value
    } finally {
      sync()
    }
  }
  function start() {
    composing = true
    interrupted = false
    echo = undefined
  }
  function end(event: Event) {
    composing = false
    const repeated = echo === el.value
    echo = el.value
    textEdits.set(event, interrupted || repeated ? 'echo' : 'commit')
    if (interrupted || repeated) sync()
    else commit()
    interrupted = false
  }
  function input(event: Event) {
    if (composing || (event instanceof InputEvent && event.isComposing)) {
      textEdits.set(event, 'draft')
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
    textEdits.set(event, repeated ? 'echo' : 'commit')
    if (repeated) sync()
    else commit()
  }
  effect(sync)
  el.addEventListener('compositionstart', start)
  el.addEventListener('compositionend', end)
  el.addEventListener('input', input)
  onCleanup(() => {
    el.removeEventListener('compositionstart', start)
    el.removeEventListener('compositionend', end)
    el.removeEventListener('input', input)
  })
  onFormReset(
    el,
    () => {
      // Never reflect typed passwords into an HTML attribute.
      if (!password?.()) el.defaultValue = model.resetValue
    },
    () => {
      interrupted = composing
      composing = false
      echo = undefined
      model.reset()
      sync()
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
