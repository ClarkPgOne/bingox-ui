import {
  bindText,
  bindToggle,
  groupRequirements,
  onFormReset,
  textEdits,
  useValueModel,
} from './model'
import { useConfig, useText } from './config'
import { derived, effect, onCleanup, signal, type Child } from 'bingox'
import { Icon, type IconName } from './icon'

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
    placeholder?: string
    icon?: IconName
    type?: 'text' | 'email' | 'password' | 'search'
    autocomplete?: string
    clearable?: boolean
    revealable?: boolean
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
      {p.icon && <Icon name={p.icon} size={17} />}
      <input
        type={visible && p.type === 'password' ? 'text' : (p.type ?? 'text')}
        aria-invalid={p.invalid || undefined}
        maxlength={p.maxLength}
        aria-label={p.label ?? p.placeholder}
        name={p.name}
        disabled={p.disabled}
        required={p.required}
        autocomplete={p.autocomplete}
        placeholder={p.placeholder}
        ref={(el) => {
          refs.input = el
          bindText(el, model, () => p.type === 'password')
        }}
      />
      {p.clearable && text && !p.disabled && (
        <button
          type="button"
          aria-label={zh ? '清空' : 'Clear'}
          onClick={() => {
            refs.input.value = ''
            refs.input.dispatchEvent(new Event('input', { bubbles: true }))
            refs.input.focus()
          }}
        >
          <Icon name="close" size={15} />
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
          <Icon name={visible ? 'eyeOff' : 'eye'} size={17} />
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
        <Icon name={p.indeterminate ? 'minus' : 'check'} size={13} />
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
    icon?: IconName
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
      {p.loading ? <span class="bx-spinner" /> : p.icon && <Icon name={p.icon} size={16} />}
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
    if (!input.checked || input.value === model.value) return
    // A radio click unchecks the previously selected sibling as well.
    const group = input.closest('.bx-radio')!
    try {
      model.value = input.value
    } finally {
      for (const option of group.querySelectorAll<HTMLInputElement>('input[type=radio]'))
        option.checked = option.value === model.value
    }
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
      {p.options.map((opt) => (
        <label class="bx-choice">
          <input
            type="radio"
            name={p.name}
            value={opt.value}
            disabled={p.disabled || opt.disabled}
            required={p.required || inherited.value}
            checked={model.value === opt.value}
            onInput={update}
            onChange={update}
            ref={(el) =>
              onFormReset(
                el,
                () => {
                  el.defaultChecked = model.resetValue === opt.value
                },
                model.reset,
              )
            }
          />
          <span class="bx-dot" />
          {opt.label}
        </label>
      ))}
    </span>
  )
}

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
let formSequence = 0
function visibleControl(field: FormControl) {
  return (
    field.closest('.bx-select')?.querySelector<HTMLElement>('[role="combobox"]') ??
    field.closest('.bx-date')?.querySelector<HTMLElement>('button') ??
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
      '.bx-checks, .bx-radio, input:not([type=hidden]), select, textarea',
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
export function Form(p: {
  children?: Child
  label?: string
  onSubmit: (data: FormData) => void
  rules?: Record<string, FormRule>
  validateOn?: 'submit' | 'blur' | 'input'
  validationMessage?: (field: FormControl) => string
}) {
  const id = 'bx-form-error-' + ++formSequence
  let message = ''
  let target: HTMLElement | undefined
  let invalidField: FormControl | undefined
  let row = 1

  const settings = useConfig()
  const errors = new Map<HTMLElement, HTMLElement>()
  const validation: { request?: AbortController } = {}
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
  async function validate(form: HTMLFormElement, submit: boolean) {
    cancel()
    const data = new FormData(form)
    if (!p.rules) {
      if (submit) p.onSubmit(data)
      return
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
        el.disabled ||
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
    if (request.signal.aborted || !form.isConnected) return
    pending = false
    const latest = new FormData(form)
    if (
      fields.some(
        (field) => !form.contains(field) || latest.get(field.name) !== data.get(field.name),
      )
    )
      return
    results.forEach((msg, i) => {
      if (!msg) return
      const field = fields[i],
        control = visibleControl(field)
      const notice = document.createElement('small')
      notice.className = 'bx-rule-error'
      notice.setAttribute('role', 'alert')
      notice.id = id + '-' + i
      notice.textContent = msg
      control.setAttribute('aria-invalid', 'true')
      control.setAttribute('aria-errormessage', notice.id)
      const group = field.closest('.bx-field')
      if (group) group.append(notice)
      else (field.closest('.bx-select,.bx-input,.bx-date,.bx-textarea') ?? field).after(notice)
      errors.set(control, notice)
    })
    if (submit) {
      if (errors.size) errors.keys().next().value?.focus()
      else p.onSubmit(data)
    }
  }
  const local = useText()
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
    invalidField = undefined
    message = ''
  }
  function clear() {
    cancel()
    clearField()
  }
  function refreshField() {
    if (!invalidField) return
    if (!invalidField.isConnected || !invalidField.willValidate || invalidField.validity.valid)
      clearField()
    else message = validationText(invalidField)
  }
  function edited(event: Event) {
    const edit = textEdits.get(event)
    // Firefox can update validity only on the input after compositionend.
    // Refresh the native error without repeating a rule or canceling its result.
    if (edit === 'echo') return refreshField()
    if (event.type === 'compositionend' && !edit) return
    if (edit === 'draft' || (event instanceof InputEvent && event.isComposing)) return cancel()
    if (p.rules && p.validateOn === 'input') {
      if (event.type === 'input' || edit === 'commit')
        void validate(event.currentTarget as HTMLFormElement, false)
    } else cancel()
    refreshField()
  }
  function connect(form: HTMLFormElement) {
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
      invalidField = field
      // Reserve a grid row directly after the invalid field (or its field group).
      const children = Array.from(form.children).filter(
        (el) => !el.classList.contains('bx-form-error'),
      )
      row = children.findIndex((el) => el.contains(field)) + 2
      target = visibleControl(field)
      target.setAttribute('aria-invalid', 'true')
      target.setAttribute('aria-errormessage', id)
      message = validationText(field)
      observer ??= new MutationObserver(refreshField)
      observer.observe(form, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['required', 'disabled', 'min', 'max', 'pattern'],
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
      aria-busy={pending}
      aria-label={p.label}
      onInput={edited}
      onCompositionEnd={edited}
      onChange={edited}
      onReset={clear}
      onSubmit={(event) => {
        event.preventDefault()
        clear()
        void validate(event.currentTarget, true)
      }}
    >
      {p.children}
      {message && (
        <span id={id} class="bx-form-error" style={{ gridRow: String(row) }} role="alert">
          <Icon name="info" size={16} />
          {message}
        </span>
      )}
    </form>
  )
}
