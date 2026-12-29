import { useConfig, useText } from './config'
import { derived, effect, onCleanup, type Child } from 'bingox'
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
  let current = p.defaultValue ?? ''
  let visible = false
  const refs = {} as { input: HTMLInputElement }
  const text = derived(() => p.value ?? current)
  const settings = useConfig()
  const zh = derived(() => (settings.locale ?? document.documentElement.lang).startsWith('zh'))
  function update(next: string) {
    current = next
    p.onUpdateValue?.(next)
  }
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
        ref={(el) => {
          refs.input = el
        }}
        type={visible && p.type === 'password' ? 'text' : (p.type ?? 'text')}
        aria-invalid={p.invalid || undefined}
        maxlength={p.maxLength}
        aria-label={p.label ?? p.placeholder}
        name={p.name}
        disabled={p.disabled}
        required={p.required}
        autocomplete={p.autocomplete}
        placeholder={p.placeholder}
        value={p.value ?? current}
        onInput={(e) => {
          if (!(e instanceof InputEvent && e.isComposing)) update(e.currentTarget.value)
        }}
        onCompositionEnd={(e: CompositionEvent) => update((e.target as HTMLInputElement).value)}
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
  let checked = p.defaultValue ?? false
  return (
    <label
      class="bx-choice"
      data-card={p.card ? '' : undefined}
      data-mixed={p.indeterminate ? '' : undefined}
    >
      <input
        aria-checked={p.indeterminate ? 'mixed' : undefined}
        indeterminate={!!p.indeterminate}
        value={p.inputValue ?? 'on'}
        type="checkbox"
        name={p.name}
        aria-label={p.label}
        checked={p.value ?? checked}
        required={p.required}
        disabled={p.disabled}
        onChange={(e) => {
          checked = e.currentTarget.checked
          p.onUpdateValue?.(checked)
        }}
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
  let checked = p.defaultValue ?? false
  return (
    <label class="bx-choice bx-switch" data-size={p.size}>
      <input
        type="checkbox"
        role="switch"
        aria-busy={!!p.loading}
        name={p.name}
        aria-label={p.label}
        checked={p.value ?? checked}
        required={p.required}
        disabled={p.disabled || p.loading}
        onChange={(e) => {
          checked = e.currentTarget.checked
          p.onUpdateValue?.(checked)
        }}
      />
      <span class="bx-track" />
      {p.loading ? <span class="bx-spinner" /> : p.icon && <Icon name={p.icon} size={16} />}
      {(p.value ?? checked) ? p.checkedText : p.uncheckedText}
      {p.children}
    </label>
  )
}

export function Radio(
  p: ChoiceProps & { name: string; variant?: 'default' | 'button' | 'card'; vertical?: boolean },
) {
  let current = p.defaultValue ?? ''
  return (
    <span
      class="bx-radio"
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
            required={p.required}
            checked={(p.value ?? current) === opt.value}
            onChange={() => {
              current = opt.value
              p.onUpdateValue?.(opt.value)
            }}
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
    const field = box?.querySelector<FormControl>('input:not([type=hidden]),select,textarea')
    if (!field) return
    const control = visibleControl(field)
    if (!control.id) control.id = id
    box.querySelector('label')!.htmlFor = control.id
    if (!control.hasAttribute('aria-label')) control.setAttribute('aria-labelledby', id + '-label')
    control.setAttribute('aria-describedby', id + '-help')
    if (p.required !== undefined) field.required = p.required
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
      }}
      class="bx-field"
      data-orientation={p.orientation}
      data-invalid={p.error ? '' : undefined}
    >
      <div class="bx-field-heading">
        <label id={id + '-label'}>
          {p.label}
          {p.required && <span aria-hidden="true"> *</span>}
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
    if (p.rules && p.validateOn === 'input') {
      if (event.type === 'input') void validate(event.currentTarget as HTMLFormElement, false)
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
