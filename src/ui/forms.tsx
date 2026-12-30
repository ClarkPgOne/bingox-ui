import type { FormState } from 'bingox/forms'
import { ChoiceList } from './choice-list'
import {
  afterFormReset,
  bindText,
  bindToggle,
  choiceWriters,
  groupRequirements,
  onFormReset,
  formEdits,
  syncForm,
  updateRadio,
  useValueModel,
} from './model'
import { useConfig, useText } from './config'
import { derived, effect, flushSync, nextTick, onCleanup, signal, type Child } from 'bingox'
import type { IconSource } from './icon'
import CheckIcon from '@bingox/ui/icons/check'
import EyeIcon from '@bingox/ui/icons/eye'
import EyeOffIcon from '@bingox/ui/icons/eyeOff'
import MinusIcon from '@bingox/ui/icons/minus'
import CloseIcon from '@bingox/ui/icons/close'
import InfoIcon from '@bingox/ui/icons/info'
import { IconSlot } from './icon-slot'

export type Model<T> =
  | {
      value: T
      onUpdateValue: (value: T) => void
      defaultValue?: never
    }
  | {
      defaultValue?: T
      value?: never
      onUpdateValue?: (value: T) => void
    }

export interface FieldProps {
  name?: string
  label?: string
  disabled?: boolean
  required?: boolean
}
export type InputProps = FieldProps &
  Model<string> & {
    readOnly?: boolean
    formatter?:(value:string)=>string
    placeholder?: string
    icon?: IconSource
    type?: 'text' | 'email' | 'password' | 'search'
    autocomplete?: string
    clearable?: boolean
    revealable?: boolean
    inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
    pattern?: string
    minLength?: number
    maxLength?: number
    showCount?: boolean
    prefix?: string
    suffix?: string
    size?: 'sm' | 'md' | 'lg'
    variant?: 'default' | 'filled' | 'plain'
    invalid?: boolean
  }
export function Input(p: InputProps) {
  const initial = p.defaultValue ?? ''
  const model = useValueModel(p, initial)
  let visible = false
  const refs = {} as { input: HTMLInputElement }
  const text = derived(() => model.value)
  const settings = useConfig()
  const zh = derived(() => (settings.locale ?? document.documentElement.lang).startsWith('zh'))
  return (
    <span
      class="bx-input"
      data-size={p.size}
      data-variant={p.variant}
      data-invalid={p.invalid ? '' : undefined}
      onClick={(e) => {
        if (!(e.target as Element).closest('button')) refs.input.focus()
      }}
    >
      {p.prefix && <span class="bx-affix">{p.prefix}</span>}
      {p.icon && <IconSlot source={p.icon} size={17} />}
      <input
        type={visible && p.type === 'password' ? 'text' : (p.type ?? 'text')}
        aria-invalid={p.invalid || undefined}
        readonly={p.readOnly}
        inputmode={p.inputMode}
        pattern={p.pattern}
        minlength={p.minLength}
        maxlength={p.maxLength}
        aria-label={p.label ?? p.placeholder}
        name={p.name}
        disabled={p.disabled}
        required={p.required}
        autocomplete={p.autocomplete}
        placeholder={p.placeholder}
        ref={(el) => {
          refs.input = el
          bindText(
            el,
            {
              get value() {
                return model.value
              },
              set value(v: string) {
                model.value = p.formatter ? p.formatter(v) : v
              },
              get resetValue() {
                return model.resetValue
              },
              capture: model.capture,
              reset: model.reset,
            },
            {
              password: () => p.type === 'password',
              onReset: () => {
                visible = false
              },
            },
          )
        }}
      />
      {p.clearable && text && !p.disabled && !p.readOnly && (
        <button
          type="button"
          aria-label={zh ? '清空' : 'Clear'}
          onClick={() => {
            refs.input.value = ''
            refs.input.dispatchEvent(new Event('input', { bubbles: true }))
            refs.input.focus()
          }}
        >
          <CloseIcon size={15} />
        </button>
      )}
      {p.type === 'password' && p.revealable && (
        <button
          type="button"
          disabled={p.disabled}
          aria-label={zh ? '显示密码' : 'Show password'}
          aria-pressed={visible}
          onClick={() => (visible = !visible)}
        >
          {visible ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
        </button>
      )}
      {p.suffix && <span class="bx-affix">{p.suffix}</span>}
      {p.showCount && (
        <small>
          {text.length}
          {p.maxLength != null && '/' + p.maxLength}
        </small>
      )}
    </span>
  )
}

export interface Option {
  label: string
  group?: string
  value: string
  disabled?: boolean
}
export type ChoiceProps = FieldProps & Model<string> & { options: Option[] }

export type ToggleProps = FieldProps & Model<boolean> & { children?: Child }
export function Checkbox(
  p: ToggleProps & { indeterminate?: boolean; card?: boolean; inputValue?: string },
) {
  const initial = p.defaultValue ?? false
  const model = useValueModel(p, initial)
  return (
    <label
      class="bx-choice"
      data-card={p.card ? '' : undefined}
      data-mixed={p.indeterminate ? '' : undefined}
    >
      <input
        aria-checked={p.indeterminate ? 'mixed' : undefined}
        value={p.inputValue ?? 'on'}
        type="checkbox"
        name={p.name}
        aria-label={p.label}
        required={p.required}
        disabled={p.disabled}
        ref={(el) => bindToggle(el, model, () => !!p.indeterminate)}
      />
      <span class="bx-check">
        {p.indeterminate ? <MinusIcon size={13} /> : <CheckIcon size={13} />}
      </span>
      {p.children}
    </label>
  )
}

export function Switch(
  p: ToggleProps & {
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
    checkedText?: string
    uncheckedText?: string
    icon?: IconSource
  },
) {
  const initial = p.defaultValue ?? false
  const model = useValueModel(p, initial)
  return (
    <label class="bx-choice bx-switch" data-size={p.size}>
      <input
        type="checkbox"
        role="switch"
        aria-busy={!!p.loading}
        name={p.name}
        aria-label={p.label}
        required={p.required}
        disabled={p.disabled || p.loading}
        ref={(el) => bindToggle(el, model)}
      />
      <span class="bx-track" />
      {p.loading ? <span class="bx-spinner" /> : p.icon && <IconSlot source={p.icon} size={16} />}
      {model.value ? p.checkedText : p.uncheckedText}
      {p.children}
    </label>
  )
}

export function Radio(
  p: ChoiceProps & { name: string; variant?: 'default' | 'button' | 'card'; vertical?: boolean },
) {
  const initial = p.defaultValue ?? ''
  const model = useValueModel(p, initial)
  const inherited = signal(false)
  function update(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    updateRadio(input, model, input.value)
  }
  return (
    <span
      class="bx-radio"
      ref={(el) => {
        groupRequirements.set(el, inherited)
      }}
      data-variant={p.variant}
      data-vertical={p.vertical ? '' : undefined}
      role="radiogroup"
      aria-label={p.label}
    >
      <ChoiceList each={p.options} by={(item) => item.value}>
        {(opt) => (
          <label class="bx-choice">
            <input
              type="radio"
              name={p.name}
              value={opt().value}
              disabled={p.disabled || opt().disabled}
              required={p.required || inherited.value}
              checked={model.value === opt().value}
              onInput={update}
              onChange={update}
              ref={(el) =>
                onFormReset(
                  el,
                  () => {
                    el.defaultChecked = model.resetValue === opt().value
                  },
                  model.reset,
                )
              }
            />
            <span class="bx-dot" />
            {opt().label}
          </label>
        )}
      </ChoiceList>
    </span>
  )
}

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
let formSequence = 0
function visibleControl(field: FormControl) {
  return (
    (field instanceof HTMLSelectElement
      ? field.closest('.bx-formlist')?.querySelector<HTMLElement>(':scope > button:enabled')
      : null) ??
    field.closest('.bx-toggles,.bx-transfer')?.querySelector<HTMLElement>('button:enabled') ??
    field.closest('.bx-select')?.querySelector<HTMLElement>('[role="combobox"]') ??
    field.closest('.bx-date')?.querySelector<HTMLElement>('button') ??
    field.closest('.bx-number')?.querySelector<HTMLElement>('input:not([type=hidden])') ??
    field
  )
}
export function Field(p: {
  label: string
  help?: string
  orientation?: 'vertical' | 'horizontal' | 'responsive'
  extra?: Child
  optional?: boolean
  error?: string
  required?: boolean
  children?: Child
}) {
  const settings = useConfig()
  const id = 'bx-field-' + ++formSequence
  const refs = {} as { box: HTMLDivElement }
  function connect() {
    const box = refs.box
    const target = box?.querySelector<HTMLElement>(
      '.bx-checks, .bx-radio, .bx-toggles, .bx-transfer, .bx-formlist, input:not([type=hidden]), select, textarea',
    )
    if (!target) return
    const group = groupRequirements.get(target)
    const control = group ? target : visibleControl(target as FormControl)
    const label = box.querySelector('.bx-field-heading > label')!
    if (group) {
      label.removeAttribute('for')
      group.value = !!p.required
    } else {
      if (!control.id) control.id = id
      label.setAttribute('for', control.id)
      if (p.required !== undefined) (target as FormControl).required = p.required
    }
    if (!control.hasAttribute('aria-label')) control.setAttribute('aria-labelledby', id + '-label')
    control.setAttribute('aria-describedby', id + '-help')
    if (p.error) {
      control.setAttribute('aria-invalid', 'true')
      control.setAttribute('aria-errormessage', id + '-error')
    } else if (control.getAttribute('aria-errormessage') === id + '-error') {
      control.removeAttribute('aria-invalid')
      control.removeAttribute('aria-errormessage')
    }
  }
  effect(() => {
    void p.error
    void p.required
    queueMicrotask(connect)
  })
  return (
    <div
      ref={(el) => {
        refs.box = el
        // A conditional child may switch from a scalar field to a group.
        const observer = new MutationObserver(connect)
        observer.observe(el, { childList: true })
        onCleanup(() => observer.disconnect())
      }}
      class="bx-field"
      data-orientation={p.orientation}
      data-invalid={p.error ? '' : undefined}
    >
      <div class="bx-field-heading">
        <label id={id + '-label'}>
          {p.label}
          {p.required && (
            <span class="bx-field-required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
          {p.optional && !p.required && (
            <small>
              {(settings.locale ?? document.documentElement.lang).startsWith('zh')
                ? '（选填）'
                : ' (optional)'}
            </small>
          )}
        </label>
        {p.extra}
      </div>
      {p.children}
      <small id={id + '-help'}>{p.help}</small>
      <small role="alert" id={id + '-error'}>
        {p.error}
      </small>
    </div>
  )
}
export type FormRule = (
  value: string,
  data: FormData,
  signal: AbortSignal,
) => string | Promise<string>
// Keep File entries and repeated controls. Dotted names and numeric indexes
// expand only when consumers ask for a structured value object.
export function formValues(data: FormData){
 const root:Record<string,unknown>=Object.create(null)
 for (const name of new Set(data.keys())){
   const path=name.replace(/\[(\d+)\]/g,'.$1').replace(/\[\]$/,'').split('.')
   if(path.some(k=>!k || ['__proto__','constructor','prototype'].includes(k)))continue
   let obj=root
   for(const [i,key] of path.entries()){
     if(Array.isArray(obj)&&!/^(0|[1-9]\d{0,4})$/.test(key))break
     if(i===path.length-1){
       const values=data.getAll(name)
       obj[key]=values.length>1||name.endsWith('[]')?values:values[0]
     }else{
       if(!Object.hasOwn(obj,key))obj[key]=/^\d+$/.test(path[i+1])?[]:Object.create(null)
       if(!obj[key]||typeof obj[key]!=='object'||obj[key] instanceof File)break
       obj=obj[key] as Record<string,unknown>
     }
   }
 }
 return root
}

function sameEntry(value: FormDataEntryValue, current: FormDataEntryValue) {
  // Empty file controls produce a fresh unnamed File on every read.
  return value === current || (
    value instanceof File && current instanceof File &&
    !value.name && !current.name && !value.size && !current.size
  )
}

// A rule receives all fields, including repeated names and unruled dependencies.
// Ignore its result if any value or its position changed without an input event.
function sameFormData(snapshot: FormData, latest: FormData) {
  const entries = latest.entries()
  for (const [name, value] of snapshot) {
    const entry = entries.next()
    if (entry.done || entry.value[0] !== name) return false
    if (!sameEntry(value, entry.value[1])) return false
  }
  return entries.next().done === true
}

export type FieldValues = Record<string, unknown>
export interface FormController {
  sync(): void
  getValue(name: string): FormDataEntryValue | null
  getValues(): FieldValues
  getSettledValues(): Promise<FieldValues>
  validate(): Promise<boolean>
  reset(): void
  setValues(values: FieldValues): void
  setErrors(errors: Record<string, string>): void
  isDirty(): boolean
}

interface Owner {
  form: HTMLFormElement
  validate(): Promise<boolean>
  resetting(): Promise<void> | undefined
  errors(messages: Record<string, string>): void
  dirty(): boolean
}
const owners = new WeakMap<FormController, Owner>()
type State = Pick<FormState<object>, 'ref' | 'dirty' | 'reset' | 'validate'>
const states = new WeakMap<FormController, State>()

// Use the same input path as a user edit so controlled fields can normalize
// or reject proposals. Composite controls can supply a typed model writer.
function writeValues(form: HTMLFormElement, values: FieldValues) {
  const written = new Set<Element>()
  for (const field of Array.from(form.elements)) {
    if (
      !(
        field instanceof HTMLInputElement ||
        field instanceof HTMLSelectElement ||
        field instanceof HTMLTextAreaElement
      ) ||
      field.form !== form ||
      field.matches(':disabled, [readonly]') ||
      !field.name ||
      !Object.hasOwn(values, field.name)
    )
      continue
    const value = values[field.name]
    if (
      field instanceof HTMLInputElement &&
      ['file', 'submit', 'reset', 'button', 'image', 'hidden'].includes(field.type)
    )
      continue
    const selected = Array.isArray(value) ? value.map(String) : [String(value ?? '')]
    const group = field.closest('.bx-role-picker') ?? field
    const write = choiceWriters.get(group)
    if (write) {
      if (!written.has(group)) {
        written.add(group)
        write(value == null ? [] : [...new Set(selected)], field)
      }
      continue
    }
    if (field instanceof HTMLInputElement && ['checkbox', 'radio'].includes(field.type)) {
      const checked =
        typeof value === 'boolean' && field.type === 'checkbox'
          ? value
          : selected.includes(field.value)
      if (field.checked === checked || (field.type === 'radio' && !checked)) continue
      field.checked = checked
    } else if (field instanceof HTMLSelectElement && field.multiple) {
      for (const option of field.options)
        if (!option.disabled) option.selected = selected.includes(option.value)
    } else field.value = selected[0] ?? ''
    field.dispatchEvent(new Event('input', { bubbles: true }))
  }
  flushSync()
}

/** Attach to one Form. Optionally share a flat model and baseline with bingox/forms. */
export function createForm<T extends object = FieldValues>(
  options: {
    state?: FormState<T>
    write?: (values: Partial<T>) => void
  } = {},
): FormController {
  function snapshot() {
    const form = owners.get(controller)?.form
    if (!form) return new FormData()
    syncForm(form)
    return new FormData(form)
  }
  const controller: FormController = {
    sync() {
      const form = owners.get(controller)?.form
      if (form) syncForm(form)
    },
    getValue: (name) => snapshot().get(name),
    getValues: () => formValues(snapshot()),
    async getSettledValues() {
      const owner = owners.get(controller)
      const reset = owner?.resetting()
      if (reset) await reset
      if (owners.get(controller) !== owner) return {}
      controller.sync()
      await nextTick()
      return owner && owners.get(controller) === owner ? formValues(new FormData(owner.form)) : {}
    },
    async validate() {
      return owners.get(controller)?.validate() ?? false
    },
    isDirty() {
      return owners.get(controller)?.dirty() ?? false
    },
    reset() {
      const owner = owners.get(controller)
      if (owner) HTMLFormElement.prototype.reset.call(owner.form)
    },
    setValues(values) {
      const form = owners.get(controller)?.form
      if (!form) return
      if (!options.write) return writeValues(form, values)
      options.write(values as Partial<T>)
      flushSync()
      form.dispatchEvent(new Event('input', { bubbles: true }))
    },
    setErrors(messages) {
      owners.get(controller)?.errors(messages)
    },
  }
  if (options.state) states.set(controller, options.state)
  return controller
}

export function Form(p: {
  controller?: FormController
  children?: Child
  label?: string
  onSubmit?: (data: FormData) => void
  onValues?: (values:Record<string,unknown>)=>void
  onValuesChange?: (data:FormData)=>void
  onDirtyChange?:(dirty:boolean)=>void
  serverError?:string
  disabled?: boolean
  layout?:'inline'|'vertical'
  submitting?:boolean
  rules?: Record<string, FormRule>
  validateOn?: 'submit' | 'blur' | 'input'
  validationMessage?: (field: FormControl) => string
}) {
  let dirty=false
  function finish(data:FormData){
    if(p.disabled||p.submitting)return
    if(p.onValues)p.onValues(formValues(data))
    p.onSubmit?.(data)
  }
  const id = 'bx-form-error-' + ++formSequence
  const nativeError = signal<FormControl | undefined>(undefined)
  let message = ''
  let target: HTMLElement | undefined
  let row = 1

  const settings = useConfig()
  const errors = new Map<HTMLElement, HTMLElement>()
  const validation: { request?: AbortController; reset?: Promise<void> } = {}
  let pending = false
  function cancel() {
    validation.request?.abort()
    pending = false
    errors.forEach((notice, control) => {
      if (control.getAttribute('aria-errormessage') === notice.id) {
        control.removeAttribute('aria-invalid')
        control.removeAttribute('aria-errormessage')
      }
      notice.remove()
    })
    errors.clear()
  }
  onCleanup(cancel)
  // An edit can originate from an unnamed button or replace every named
  // control. Retire each server error only when its submitted values change.
  const supplied = new Map<string, { message: string; values: FormDataEntryValue[] }>()
  function showError(field: FormControl, msg: string) {
    const control = visibleControl(field)
    const notice = document.createElement('small')
    notice.className = 'bx-rule-error'
    notice.setAttribute('role', 'alert')
    notice.id = id + '-' + errors.size
    notice.textContent = msg
    control.setAttribute('aria-invalid', 'true')
    control.setAttribute('aria-errormessage', notice.id)
    const group = field.closest('.bx-field')
    if (group) group.append(notice)
    else (field.closest('.bx-select,.bx-input,.bx-date,.bx-textarea,.bx-toggles,.bx-transfer') ?? field).after(notice)
    errors.set(control, notice)
  }
  function showSupplied(form: HTMLFormElement) {
    if (!supplied.size) return
    const data = new FormData(form)
    for (const [name, { values }] of supplied) {
      const now = data.getAll(name)
      if (now.length !== values.length || now.some((v, i) => !sameEntry(v, values[i])))
        supplied.delete(name)
    }
    const seen = new Set<string>()
    for (const node of form.elements) {
      if (
        !(
          node instanceof HTMLInputElement ||
          node instanceof HTMLSelectElement ||
          node instanceof HTMLTextAreaElement
        ) ||
        node.matches(':disabled') ||
        seen.has(node.name)
      )
        continue
      const msg = supplied.get(node.name)?.message
      if (msg) {
        showError(node, msg)
        seen.add(node.name)
      }
    }
  }
  async function validate(
    form: HTMLFormElement,
    submit: boolean,
    explicit = false,
  ): Promise<boolean> {
    cancel()
    if (submit || explicit) {
      if (p.disabled || p.submitting) return false
      syncForm(form)
      if (!form.isConnected || !HTMLFormElement.prototype.checkValidity.call(form)) return false
      if (p.controller && states.get(p.controller)?.validate() === false) return false
    }
    showSupplied(form)
    if (errors.size) {
      if (submit || explicit) errors.keys().next().value?.focus()
      return false
    }
    const data = new FormData(form)
    if (!p.rules) {
      if (submit) finish(data)
      return true
    }
    const request = new AbortController()
    validation.request = request
    pending = true
    const seen = new Set<string>()
    const fields = Array.from(form.elements).filter((el): el is FormControl => {
      if (
        !(
          el instanceof HTMLInputElement ||
          el instanceof HTMLSelectElement ||
          el instanceof HTMLTextAreaElement
        ) ||
        el.matches(':disabled') ||
        !el.name ||
        seen.has(el.name) ||
        !Object.hasOwn(p.rules!, el.name)
      )
        return false
      seen.add(el.name)
      return true
    })
    const results = await Promise.all(
      fields.map(async (field) => {
        try {
          return await p.rules![field.name](
            String(data.get(field.name) ?? ''),
            data,
            request.signal,
          )
        } catch {
          return (settings.locale ?? document.documentElement.lang).startsWith('zh')
            ? '校验失败，请重试'
            : 'Validation failed. Try again.'
        }
      }),
    )
    if (request.signal.aborted || !form.isConnected) return false
    pending = false
    if (fields.some((field) => !form.contains(field)) || !sameFormData(data, new FormData(form)))
      return false
    // A pending file check can invalidate the form without changing its accepted values.
    if ((submit || explicit) && !HTMLFormElement.prototype.checkValidity.call(form)) return false
    results.forEach((msg, i) => {
      if (!msg) return
      showError(fields[i], msg)
    })
    if (submit || explicit) {
      if (errors.size) errors.keys().next().value?.focus()
      else if (submit) finish(data)
    }
    return !errors.size
  }
  const local = useText()
  // Subscribe to locale changes only while showing a native validation error.
  // Publish a string so observing the alert itself cannot retrigger a render.
  effect(() => {
    const field = nativeError.value
    message = field ? validationText(field) : ''
  })
  function validationText(field: FormControl) {
    const custom = p.validationMessage?.(field)
    if (custom || field.validity.customError) return custom || field.validationMessage
    if (field.validity.valueMissing) {
      if (field.type === 'checkbox' || field.type === 'radio' || field instanceof HTMLSelectElement)
        return local('请至少选择一项', 'Choose at least one option.')
      if (field.type === 'file') return local('请选择文件', 'Choose a file.')
      return local('请填写此项', 'Fill out this field.')
    }
    if (field.validity.typeMismatch && field.type === 'email')
      return local('请输入有效的邮箱地址', 'Enter a valid email address.')
    if (field.validity.tooShort && 'minLength' in field)
      return local(`请至少输入 ${field.minLength} 个字符`, `Enter at least ${field.minLength} characters.`)
    if (field.validity.patternMismatch && !field.title)
      return local('请按要求的格式填写', 'Match the requested format.')
    return field.validationMessage
  }
  // A sibling checkbox or a removed row can resolve an error without editing its input.
  let observer: MutationObserver | undefined
  onCleanup(() => observer?.disconnect())
  function clearField() {
    observer?.disconnect()
    target?.removeAttribute('aria-invalid')
    target?.removeAttribute('aria-errormessage')
    target = undefined
    nativeError.value = undefined
  }
  function clear() {
    cancel()
    clearField()
  }
  function refreshField() {
    const field = nativeError.value
    if (!field) return
    if (!field.isConnected || !field.willValidate || field.validity.valid) clearField()
    else message = validationText(field)
  }
  function edited(event: Event) {
    const edit = formEdits.get(event)
    if (edit === 'internal') return
    const form = event.currentTarget as HTMLFormElement
    // Firefox can update validity only on the input after compositionend.
    // Refresh the native error without repeating a rule or canceling its result.
    if (edit === 'echo') return refreshField()
    if (event.type === 'compositionend' && !edit) return
    if (edit === 'draft' || (event instanceof InputEvent && event.isComposing)) return cancel()
    if (edit === 'defer') {
      cancel()
      nextTick().then(() => {
        if (form.isConnected) changed(form)
      })
      return
    }
    if (
      event.type === 'input' ||
      edit === 'commit' ||
      (event.type === 'change' && event.target instanceof HTMLInputElement && event.target.type === 'file')
    ) return changed(form)
    if (!p.rules || p.validateOn !== 'input') cancel()
    refreshField()
  }
  function changed(form: HTMLFormElement) {
    if (!dirty) {
      dirty = true
      p.onDirtyChange?.(true)
    }
    p.onValuesChange?.(new FormData(form))
    if (p.rules && p.validateOn === 'input') void validate(form, false)
    else cancel()
    if (supplied.size && !errors.size) showSupplied(form)
    refreshField()
  }
  function connect(form: HTMLFormElement) {
    effect(() => {
      const controller = p.controller
      if (!controller) return
      const state = states.get(controller)
      state?.ref(form)
      const owner: Owner = {
        form,
        async validate() {
          if (validation.reset) await validation.reset
          controller.sync()
          await nextTick()
          if (owners.get(controller) !== owner) return false
          clear()
          return validate(form, false, true)
        },
        resetting: () => validation.reset,
        errors(messages) {
          clear()
          supplied.clear()
          const data = new FormData(form)
          for (const [name, message] of Object.entries(messages))
            if (message) supplied.set(name, { message, values: data.getAll(name) })
          showSupplied(form)
        },
        dirty: () => state?.dirty ?? dirty,
      }
      owners.set(controller, owner)
      onCleanup(() => {
        if (owners.get(controller) === owner) owners.delete(controller)
      })
    })
    // Native validation still blocks submission. Replace only the browser's floating hint.
    function invalid(event: Event) {
      const field = event.target
      if (!(
        field instanceof HTMLInputElement ||
        field instanceof HTMLSelectElement ||
        field instanceof HTMLTextAreaElement
      ))
        return
      if (event.defaultPrevented) return
      event.preventDefault()
      if (form.querySelector('input:invalid,select:invalid,textarea:invalid') !== field) return
      clear()
      // Reserve a grid row directly after the invalid field (or its field group).
      const children = Array.from(form.children).filter(
        (el) => !el.classList.contains('bx-form-error'),
      )
      row = children.findIndex((el) => el.contains(field)) + 2
      target = visibleControl(field)
      target.setAttribute('aria-invalid', 'true')
      target.setAttribute('aria-errormessage', id)
      nativeError.value = field
      observer ??= new MutationObserver(refreshField)
      observer.observe(form, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
          'required',
          'disabled',
          'min',
          'max',
          'pattern',
          'minlength',
          'maxlength',
          'type',
          'aria-busy',
        ],
      })
      target.focus()
    }
    function blur(e: FocusEvent) {
      if (
        p.rules &&
        p.validateOn === 'blur' &&
        e.target instanceof HTMLElement &&
        e.target.matches('input,select,textarea,[role=combobox]')
      )
        void validate(form, false)
    }
    form.addEventListener('focusout', blur)
    onCleanup(() => form.removeEventListener('focusout', blur))
    form.addEventListener('invalid', invalid, true)
    onCleanup(() => form.removeEventListener('invalid', invalid, true))
  }
  return (
    <form
      class="bx-form"
      ref={connect}
      data-layout={p.layout}
      inert={p.disabled||p.submitting?true:undefined}
      aria-disabled={p.disabled}
      aria-busy={pending||!!p.submitting}
      aria-label={p.label}
      onInput={edited}
      onCompositionEnd={edited}
      onChange={edited}
      onReset={(event: Event) => {
        const form = event.currentTarget as HTMLFormElement
        if (p.controller && states.has(p.controller)) {
          // FormState owns the reset and restores its last accepted baseline.
          supplied.clear()
          clear()
          dirty = false
          p.onDirtyChange?.(false)
          return
        }
        const request = validation.request
        const reset = afterFormReset(event, () => {
          if (!form.isConnected) return
          supplied.clear()
          if (request === validation.request) clear()
          dirty = false
          p.onDirtyChange?.(false)
        }).then(() => nextTick())
        validation.reset = reset
        reset.then(() => {
          if (validation.reset === reset) validation.reset = undefined
        })
      }}
      onSubmit={async (event) => {
        event.preventDefault()
        const form = event.currentTarget
        // reset() followed immediately by requestSubmit() must include restored
        // repeated fields, which may still be mounting when submit fires.
        if (validation.reset) {
          await validation.reset
          if (!form.isConnected || !form.checkValidity()) return
        }
        clear()
        void validate(form, true)
      }}
    >
      {p.children}
      {p.serverError&&<span class="bx-form-error" role="alert">{p.serverError}</span>}
      {message && (
        <span id={id} class="bx-form-error" style={{ gridRow: String(row) }} role="alert">
          <InfoIcon size={16} />
          {message}
        </span>
      )}
    </form>
  )
}
