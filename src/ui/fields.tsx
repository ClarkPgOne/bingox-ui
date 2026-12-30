import { ChoiceList, useButtonChoices } from './choice-list'
import {
  bindInputReset,
  registerField,
  bindText,
  bindModelReset,
  compositeEdit,
  internalEdit,
  formEdits,
  groupRequirements,
  notifyFieldChange,
  onFormReset,
  updateRadio,
  useValueModel,
} from './model'
import { useText } from './config'
import { useConfig } from './config'
import { derived, effect, nextTick, onCleanup, signal, type Child } from 'bingox'
import { Checkbox, type FieldProps, type Model, type Option } from './forms'
import { Select } from './select'
import HeartIcon from '@bingox/ui/icons/heart'
import StarIcon from '@bingox/ui/icons/star'
import CheckIcon from '@bingox/ui/icons/check'
import CloseIcon from '@bingox/ui/icons/close'
import FileIcon from '@bingox/ui/icons/file'
import LeftIcon from '@bingox/ui/icons/left'
import MinusIcon from '@bingox/ui/icons/minus'
import PlusIcon from '@bingox/ui/icons/plus'
import RightIcon from '@bingox/ui/icons/right'
import SearchIcon from '@bingox/ui/icons/search'
import UploadIcon from '@bingox/ui/icons/upload'
import { attachMenu } from './popup'

type Control<T> = FieldProps & Model<T>
function fitText(el: HTMLTextAreaElement, enabled: boolean) {
  if (!el?.isConnected) return
  el.style.height = enabled ? 'auto' : ''
  if (enabled) el.style.height = Math.min(210, el.scrollHeight + 2) + 'px'
}
export function Textarea(
  p: Control<string> & {
    placeholder?: string
    rows?: number
    maxLength?: number
    showCount?: boolean
    resize?: boolean
    readOnly?: boolean
    autoSize?: boolean
  },
) {
  const initial = p.defaultValue ?? ''
  const model = useValueModel(p, initial)
  const text = derived(() => model.value)
  const refs = {} as { input: HTMLTextAreaElement }
  effect(() => {
    void text
    void p.rows
    const auto = p.autoSize
    if (auto != null) nextTick().then(() => fitText(refs.input, auto))
  })
  return (
    <label class="bx-textarea">
      <textarea
        ref={(el) => {
          refs.input = el
          bindText(el, model)
        }}
        readonly={p.readOnly}
        aria-label={p.label ?? p.placeholder}
        rows={p.rows ?? 4}
        maxlength={p.maxLength}
        disabled={p.disabled}
        required={p.required}
        name={p.name}
        placeholder={p.placeholder}
        style={{ resize: p.autoSize || p.resize === false ? 'none' : 'vertical' }}
      />
      {p.showCount && (
        <small>
          {text.length}
          {p.maxLength != null && '/' + p.maxLength}
        </small>
      )}
    </label>
  )
}
type Numeric = Control<number> & { min?: number; max?: number; step?: number }
function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}
/** The text being edited can be empty or invalid without committing a model change. */
export type NumberDraft = {
  text: string
  value: number | null
  state: 'empty' | 'invalid' | 'valid'
}
export function InputNumber(
  p: Numeric & {
    suffix?: string
    controls?: boolean
    precision?: number
    formatter?: (value: number) => string
    parser?: (value: string) => number
    onDraftChange?: (draft: NumberDraft) => void
  },
) {
  const local = useText()
  const model = useValueModel(p, p.defaultValue ?? p.min ?? 0)
  const min = derived(() => p.min ?? -Infinity),
    max = derived(() => p.max ?? Infinity)
  const value = derived(() => clamp(model.value, min, max))
  const step = derived(() => Math.max(0.0000001, p.step ?? 1))
  const formatted = derived(() => !!(p.formatter || p.parser))
  const refs = {} as { input: HTMLInputElement }
  let draft: { text: string; number: number; invalid?: boolean } | undefined
  effect(() => {
    if (draft && draft.number !== value) {
      draft = undefined
      refs.input?.setCustomValidity('')
    }
  })
  function allowed(n: number) {
    if (!Number.isFinite(n) || n < min || n > max) return false
    // Formatted currency fields may accept decimals without a declared step.
    if (formatted && p.step == null) return true
    const steps = (n - (p.min ?? 0)) / step
    return Math.abs(steps - Math.round(steps)) <= 1e-8
  }
  function update(n: number) {
    const rounded = Number(n.toFixed(clamp(p.precision ?? 10, 0, 15)))
    if (!p.disabled && allowed(rounded)) model.value = rounded
  }
  function display(n: number) {
    return (
      p.formatter?.(n) ?? (p.precision == null ? String(n) : n.toFixed(clamp(p.precision, 0, 15)))
    )
  }
  function parse(el: HTMLInputElement) {
    return p.parser?.(el.value) ?? Number(el.value)
  }
  function edit(input: HTMLInputElement) {
    if (p.disabled) return
    const text = input.value
    const empty = text === '' && !input.validity.badInput
    const n = empty
      ? NaN
      : formatted
        ? text === display(value)
          ? value
          : parse(input)
        : input.valueAsNumber
    const valid = allowed(n) && (formatted || input.validity.valid)
    if (formatted)
      input.setCustomValidity(
        !empty && !valid ? local('请输入有效数字', 'Enter a valid number.') : '',
      )
    p.onDraftChange?.({
      text,
      value: Number.isFinite(n) ? n : null,
      state: empty ? 'empty' : valid ? 'valid' : 'invalid',
    })
    if (!valid) {
      // A draft observer can update the parent (e.g. clearing an order total).
      // Keep the user's text until correction, external replacement or reset.
      draft = { text, number: value, invalid: true }
      return
    }
    update(n)
    draft = formatted && value === n ? { text, number: n } : undefined
    if (value !== n) input.value = display(value)
  }
  function finish(input: HTMLInputElement) {
    // Blur only formats accepted values. It must never bypass input validation.
    if (input.value === '' || !input.validity.valid) return
    draft = undefined
    input.value = display(value)
  }
  function adjust(delta: number) {
    const base = p.min ?? 0
    const count = (value - base) / step
    const index = delta > 0 ? Math.floor(count + 1e-8) + 1 : Math.ceil(count - 1e-8) - 1
    draft = undefined
    update(base + index * step)
    nextTick().then(() => {
      refs.input.value = display(value)
      refs.input.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
  return (
    <span class="bx-number">
      {p.controls !== false && (
        <button
          type="button"
          aria-label={local('减少', 'Decrease')}
          disabled={p.disabled || value <= min}
          onClick={() => adjust(-1)}
        >
          <MinusIcon size={15} />
        </button>
      )}
      <input
        ref={(el) => {
          refs.input = el
          bindInputReset(
            el,
            model,
            (n) => display(clamp(n, min, max)),
            () => {
              draft = undefined
              el.setCustomValidity('')
            },
          )
        }}
        type={formatted ? 'text' : 'number'}
        inputmode="decimal"
        aria-label={p.label ?? local('数量', 'Quantity')}
        name={formatted ? undefined : p.name}
        required={p.required}
        disabled={p.disabled}
        value={draft?.number === value ? draft.text : display(value)}
        min={p.min}
        max={p.max}
        step={step}
        onInput={(e) => edit(e.currentTarget)}
        onBlur={(e) => finish(e.currentTarget)}
      />
      {formatted && p.name && (
        <input
          type="hidden"
          name={p.name}
          disabled={p.disabled}
          value={draft?.number === value && draft.invalid ? '' : String(value)}
        />
      )}
      {p.suffix && <small>{p.suffix}</small>}
      {p.controls !== false && (
        <button
          type="button"
          aria-label={local('增加', 'Increase')}
          disabled={p.disabled || value >= max}
          onClick={() => adjust(1)}
        >
          <PlusIcon size={15} />
        </button>
      )}
    </span>
  )
}
export function Slider(
  p: Numeric & { showValue?: boolean; unit?: string; vertical?: boolean; reverse?: boolean },
) {
  const local = useText()
  const model = useValueModel(p, p.defaultValue ?? p.min ?? 0)
  const min = derived(() => p.min ?? 0),
    max = derived(() => p.max ?? 100)
  const step = derived(() => (p.step && p.step > 0 ? p.step : 1))
  // Match the range input's step base and round ties towards the larger value.
  function snap(n: number) {
    const last = Math.max(0, Math.floor(Number(((max - min) / step).toPrecision(15))))
    const ticks = Math.round(Number(((n - min) / step).toPrecision(15)))
    return Number((min + clamp(ticks, 0, last) * step).toPrecision(15))
  }
  const value = derived(() => snap(model.value))
  return (
    <label
      class="bx-slider"
      data-vertical={p.vertical ? '' : undefined}
      data-reverse={p.reverse ? '' : undefined}
    >
      <input
        type="range"
        ref={(el) => bindInputReset(el, model, (n) => String(snap(n)))}
        aria-orientation={p.vertical ? 'vertical' : 'horizontal'}
        min={min}
        max={max}
        step={step}
        name={p.name}
        value={value}
        aria-label={p.label ?? local('数值', 'Value')}
        disabled={p.disabled}
        style={{ '--bx-fill': (100 * (value - min)) / (max - min || 1) + '%' }}
        onInput={(e) => {
          const input = e.currentTarget
          try {
            model.value = input.valueAsNumber
          } finally {
            if (input.valueAsNumber !== value) input.value = String(value)
          }
        }}
      />
      {p.showValue !== false && (
        // A native form reset can replace the output's text nodes in WebKit.
        // Bind to the element itself so later edits still update the label.
        <output
          ref={(el) =>
            effect(() => {
              el.defaultValue = String(value) + (p.unit ?? '')
            })
          }
        />
      )}
    </label>
  )
}
let scoreSeq = 0
export function Rate(p: Control<number> & { count?: number; heart?: boolean; readOnly?: boolean }) {
  const local = useText()
  const name = 'bx-rating-' + ++scoreSeq
  const model = useValueModel(p, p.defaultValue ?? 0)
  let preview = 0
  const max = derived(() => clamp(Math.floor(p.count ?? 5), 1, 20))
  const value = derived(() =>
    Number.isInteger(model.value) && model.value > 0 && model.value <= max ? model.value : 0,
  )
  effect(() => {
    if (p.disabled || p.readOnly || preview > max) preview = 0
  })
  function update(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    preview = 0
    updateRadio(input, model, Number(input.value))
  }
  return (
    <span
      class="bx-rate"
      role="radiogroup"
      aria-label={p.label ?? local('评分', 'Rating')}
      onPointerLeave={() => (preview = 0)}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <label
          data-on={n <= (preview || value) ? '' : undefined}
          onPointerEnter={() => {
            if (!p.disabled && !p.readOnly) preview = n
          }}
        >
          <input
            type="radio"
            name={p.name ?? name}
            value={String(n)}
            aria-label={n + ' / ' + max}
            disabled={p.disabled || p.readOnly}
            required={p.required}
            checked={n === value}
            ref={(el) =>
              onFormReset(
                el,
                () => {
                  el.defaultChecked = model.resetValue === n
                },
                () => {
                  preview = 0
                  model.reset()
                  el.checked = model.value === n
                },
              )
            }
            onInput={update}
            onChange={update}
          />
          {p.heart ? <HeartIcon size={21} /> : <StarIcon size={21} />}
        </label>
      ))}
      {p.readOnly && !p.disabled && p.name && value > 0 && (
        <input type="hidden" name={p.name} value={String(value)} />
      )}
    </span>
  )
}
interface FileJob {
  progress: number
  state: 'idle' | 'uploading' | 'done' | 'failed' | 'cancelled'
  url?: string
  request?: AbortController
}
export function Upload(
  p: FieldProps & {
    accept?: string
    multiple?: boolean
    paste?: boolean
    maxCount?: number
    beforeUpload?: (file: File) => boolean | Promise<boolean>
    onReject?: (file: File) => void
    fileList?: File[]
    dropzone?: boolean
    preview?: boolean
    request?: (
      file: File,
      progress: (percent: number) => void,
      signal: AbortSignal,
    ) => Promise<void>
    onFiles?: (files: File[]) => void
  },
) {
  const settings = useConfig()
  const local = (zh: string, en: string) =>
    (settings.locale ?? document.documentElement.lang).startsWith('zh') ? zh : en
  let files: File[] = []
  const jobs = new Map<File, FileJob>()
  let version = 0
  const entries = derived(() => {
    void version
    return files.map((file) => ({ file, job: jobs.get(file)! }))
  })
  function dispose(file: File) {
    const job = jobs.get(file)
    job?.request?.abort()
    if (job?.url) URL.revokeObjectURL(job.url)
    jobs.delete(file)
  }
  function cancel(file: File) {
    const job = jobs.get(file)!
    job.request?.abort()
    job.state = 'cancelled'
    version++
  }
  async function start(file: File) {
    if (!p.request) return
    const job = jobs.get(file)!
    const request = new AbortController()
    job.request = request
    job.progress = 0
    job.state = 'uploading'
    version++
    try {
      await p.request(
        file,
        (n) => {
          if (!request.signal.aborted && job.state === 'uploading' && Number.isFinite(n)) {
            job.progress = Math.min(100, Math.max(0, Math.round(n)))
            version++
          }
        },
        request.signal,
      )
      if (request.signal.aborted) return
      job.state = 'done'
      job.progress = 100
    } catch {
      if (request.signal.aborted) return
      job.state = 'failed'
    }
    version++
  }
  function change(next: File[], notify = true) {
    for (const file of jobs.keys()) if (!next.includes(file)) dispose(file)
    for (const file of next)
      if (!jobs.has(file)) {
        const url =
          p.preview && file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
        jobs.set(file, { progress: 0, state: 'idle', url })
        void start(file)
      }
    files = next
    if (notify) p.onFiles?.(next)
  }
  onCleanup(() => {
    for (const f of jobs.keys()) dispose(f)
  })
  let dragging = false
  const refs = { attempt: 0, notifying: false } as {
    input: HTMLInputElement
    attempt: number
    notifying: boolean
  }
  function reflect(list: File[]) {
    const data = new DataTransfer()
    list.forEach((f) => data.items.add(f))
    refs.input.files = data.files
  }
  function invalidate() {
    refs.attempt++
    refs.input.setCustomValidity('')
    refs.input.removeAttribute('aria-busy')
  }
  function publish(next: File[]) {
    invalidate()
    const previous = files
    if (p.fileList !== undefined) {
      // The parent can reject, reorder or replace the proposed files.
      p.onFiles?.(next)
      next = p.fileList
      reflect(next)
    } else {
      reflect(next)
      change(next)
    }
    if (previous.length === next.length && previous.every((f, i) => f === next[i])) return
    // Forward one native event pair only after the final FileList is installed.
    refs.notifying = true
    try {
      refs.input.dispatchEvent(new Event('input', { bubbles: true }))
      refs.input.dispatchEvent(new Event('change', { bubbles: true }))
    } finally {
      refs.notifying = false
    }
  }
  // File pickers treat "accept" as a hint. Apply the same policy to all
  // entry points, including a drop or a paste with a mix of file types.
  function matches(file: File, types: string[]) {
    if (!types.length) return true
    return types.some((type) => {
      if (type === '*/*') return true
      if (type.startsWith('.')) return file.name.toLowerCase().endsWith(type)
      if (type.endsWith('/*')) return file.type.startsWith(type.slice(0, -1))
      return file.type === type
    })
  }
  async function accept(next: File[]) {
    const id = ++refs.attempt
    reflect(files)
    if (p.disabled) return invalidate()
    const types = (p.accept ?? '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean)
    const limit = Math.min(p.maxCount ?? Infinity, p.multiple ? Infinity : 1)
    if (p.beforeUpload && next.length) {
      refs.input.setAttribute('aria-busy', 'true')
      refs.input.setCustomValidity(
        local('请等待文件检查完成', 'Wait for the file check to finish.'),
      )
    }
    const valid: File[] = []
    const rejected: File[] = []
    for (const f of next) {
      let allow = valid.length < limit && matches(f, types)
      try {
        if (allow && p.beforeUpload) allow = await p.beforeUpload(f)
      } catch {
        allow = false
      }
      if (id !== refs.attempt || !refs.input.isConnected) return
      if (p.disabled) return invalidate()
      if (allow) valid.push(f)
      else rejected.push(f)
    }
    // Preserve the prior files on a fully rejected batch. Report rejections
    // after publication so an accepted sibling cannot clear the warning.
    if (next.length && !valid.length) invalidate()
    else publish(valid)
    for (const file of rejected) p.onReject?.(file)
  }
  onCleanup(() => {
    refs.attempt++
  })
  function drop(e: DragEvent) {
    e.preventDefault()
    dragging = false
    if (p.disabled || !e.dataTransfer) return
    if (e.dataTransfer.files.length) void accept(Array.from(e.dataTransfer.files))
  }
  return (
    <div
      class="bx-upload"
      onPaste={(e: ClipboardEvent) => {
        if (!p.disabled && p.paste && e.clipboardData?.files.length) {
          e.preventDefault()
          void accept(Array.from(e.clipboardData.files))
        }
      }}
    >
      <label
        data-drop={p.dropzone ? '' : undefined}
        data-dragging={dragging ? '' : undefined}
        onDragOver={(e: DragEvent) => {
          e.preventDefault()
          if (!p.disabled) dragging = true
        }}
        onDragLeave={() => (dragging = false)}
        onDrop={drop}
      >
        <input
          ref={(el) => {
            refs.input = el
            effect(() => {
              if (p.disabled) {
                dragging = false
                invalidate()
              }
            })
            effect(() => {
              if (p.fileList !== undefined) {
                invalidate()
                reflect(p.fileList)
                change(p.fileList, false)
              }
            })
            onFormReset(
              el,
              () => {},
              () => {
                invalidate()
                dragging = false
                if (p.fileList !== undefined) reflect(p.fileList)
                else change([])
              },
            )
          }}
          type="file"
          name={p.name}
          required={p.required}
          accept={p.accept}
          multiple={p.multiple}
          disabled={p.disabled}
          onInput={(e) => {
            if (!refs.notifying) e.stopPropagation()
          }}
          onChange={(e) => {
            if (refs.notifying) return internalEdit(e)
            e.stopPropagation()
            void accept(Array.from(e.currentTarget.files ?? []))
          }}
        />
        <UploadIcon size={17} />
        {p.label ?? local('选择文件', 'Choose files')}
      </label>
      {entries.map(({ file: f, job }, i) => (
        <div class="bx-upload-item">
          {job.url ? <img src={job.url} alt={f.name} /> : <FileIcon size={16} />}
          <div>
            <span>{f.name}</span>
            {job.state !== 'idle' && (
              <small role="status" data-state={job.state}>
                {job.state === 'uploading' ? (
                  <>
                    <progress aria-label={f.name} max={100} value={job.progress} />
                    {job.progress}%
                  </>
                ) : job.state === 'done' ? (
                  local('已完成', 'Complete')
                ) : job.state === 'failed' ? (
                  local('上传失败', 'Failed')
                ) : (
                  local('已取消', 'Cancelled')
                )}
              </small>
            )}
          </div>
          {job.state === 'uploading' && (
            <button type="button" disabled={p.disabled} onClick={() => cancel(f)}>
              {local('取消', 'Cancel')}
            </button>
          )}
          {(job.state === 'cancelled' || job.state === 'failed') && (
            <button type="button" disabled={p.disabled} onClick={() => start(f)}>
              {local('重试', 'Retry')}
            </button>
          )}
          <button
            type="button"
            disabled={p.disabled}
            aria-label={local('移除 ', 'Remove ') + f.name}
            onClick={() => publish(files.filter((_, j) => j !== i))}
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
export function CheckboxGroup(
  p: Control<string[]> & {
    options: Option[]
    vertical?: boolean
    card?: boolean
    selectAll?: boolean
  },
) {
  const local = useText()
  const inherited = signal(false)
  const model = useValueModel<string[]>(p, p.defaultValue ?? [])
  const selected = derived(() => model.value)
  const keys = derived(() => p.options.filter((o) => !o.disabled).map((o) => o.value))
  const count = derived(() => keys.filter((key) => selected.includes(key)).length)
  function update(next: string[]) {
    model.value = next
  }
  return (
    <div
      class="bx-checks"
      onInput={compositeEdit}
      ref={(el) => {
        groupRequirements.set(el, inherited)
        bindModelReset(el, model)
      }}
      role="group"
      aria-label={p.label}
      data-vertical={p.vertical ? '' : undefined}
    >
      {/* Empty groups have no enabled checkbox to enforce native validity. */}
      {!keys.length && (p.required || inherited.value) && !p.disabled && (
        <select class="bx-visually-hidden" tabindex="-1" aria-label={p.label} required />
      )}
      {p.selectAll && (
        <Checkbox
          disabled={p.disabled || !keys.length}
          value={count === keys.length && count > 0}
          indeterminate={count > 0 && count < keys.length}
          onUpdateValue={(checked) =>
            update(
              checked
                ? [...new Set([...selected, ...keys])]
                : selected.filter((s) => !keys.includes(s)),
            )
          }
        >
          {local('全选', 'All')}
        </Checkbox>
      )}
      <ChoiceList each={p.options} by={(item) => item.value}>
        {(o) => (
          <Checkbox
            card={p.card}
            name={p.name}
            inputValue={o().value}
            disabled={p.disabled || o().disabled}
            required={(p.required || inherited.value) && !count}
            value={selected.includes(o().value)}
            onUpdateValue={(checked) =>
              update(checked ? [...selected, o().value] : selected.filter((s) => s !== o().value))
            }
          >
            {o().label}
          </Checkbox>
        )}
      </ChoiceList>
    </div>
  )
}
export function ColorPicker(
  p: Control<string> & {
    colors?: string[]
    custom?: boolean
    alpha?: boolean
    gradient?: boolean
    format?: 'hex' | 'rgb' | 'hsl'
    onFormat?: (text: string) => void
  },
) {
  const local = useText()
  const colors = derived(
    () => p.colors ?? ['#1d5ecb', '#7852bd', '#bc3658', '#d97023', '#14765d', '#272c36'],
  )
  const model = useValueModel(p, p.defaultValue ?? colors[0] ?? '#1d5ecb')
  const value = derived(() => model.value)
  const refs = {} as { field: HTMLInputElement }
  const hex = derived(() => value.slice(0, 7))
  const opacity = derived(() => (value.length === 9 ? parseInt(value.slice(7), 16) : 255))
  function format(color: string, end: string) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
    const alpha =
      color.length === 9 ? ' / ' + Math.round(parseInt(color.slice(7), 16) / 2.55) + '%' : ''
    const max = Math.max(r, g, b),
      min = Math.min(r, g, b),
      d = max - min
    const l = (max + min) / 510,
      s = d ? d / 255 / (1 - Math.abs(2 * l - 1)) : 0
    const h = d
      ? ((max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360
      : 0
    const result =
      p.format === 'rgb'
        ? 'rgb(' + [r, g, b].join(' ') + alpha + ')'
        : p.format === 'hsl'
          ? 'hsl(' +
            Math.round(h) +
            ' ' +
            Math.round(100 * s) +
            '% ' +
            Math.round(l * 100) +
            '%' +
            alpha +
            ')'
          : color
    return p.gradient ? 'linear-gradient(90deg, ' + result + ', ' + end + ')' : result
  }
  const defaultEnd = '#83b9fb'
  let end = defaultEnd
  function pick(color: string, input?: HTMLInputElement) {
    const previous = model.value
    model.value =
      p.alpha && color.length === 7 ? color + opacity.toString(16).padStart(2, '0') : color
    refs.field.value = model.value
    if (input) input.value = input.type === 'range' ? String(opacity) : hex
    if (model.value === previous) return
    p.onFormat?.(format(model.value, end))
    if (!input) notifyFieldChange(refs.field, model, previous)
  }
  return (
    <span role="group" aria-label={p.label ?? local('颜色', 'Color')} class="bx-colors">
      {colors.map((c) => (
        <button
          type="button"
          style={{ background: c }}
          aria-label={c}
          disabled={p.disabled}
          aria-pressed={c.toLowerCase() === hex.toLowerCase()}
          onClick={() => pick(c)}
        >
          {c.toLowerCase() === hex.toLowerCase() && <CheckIcon size={16} />}
        </button>
      ))}
      {p.custom !== false && (
        <label>
          <PlusIcon size={15} />
          <input
            type="color"
            ref={(el) => bindInputReset(el, model, (v) => v.slice(0, 7))}
            value={hex}
            aria-label={local('自选颜色', 'Custom color')}
            disabled={p.disabled}
            onInput={(e) => pick(e.currentTarget.value, e.currentTarget)}
          />
        </label>
      )}
      {p.alpha && (
        <input
          class="bx-alpha"
          type="range"
          min="0"
          max="255"
          ref={(el) =>
            bindInputReset(el, model, (v) =>
              String(v.length === 9 ? parseInt(v.slice(7), 16) : 255),
            )
          }
          value={opacity}
          aria-label={local('透明度', 'Opacity')}
          disabled={p.disabled}
          onInput={(e) =>
            pick(hex + Number(e.currentTarget.value).toString(16).padStart(2, '0'), e.currentTarget)
          }
        />
      )}
      {p.gradient && (
        <label style={{ background: end }}>
          <input
            type="color"
            ref={(el) =>
              onFormReset(
                el,
                () => {
                  el.defaultValue = defaultEnd
                },
                () => {
                  end = defaultEnd
                },
              )
            }
            value={end}
            aria-label={local('结束色', 'End color')}
            disabled={p.disabled}
            onInput={(e) => {
              end = e.currentTarget.value
              p.onFormat?.(format(value, end))
            }}
          />
        </label>
      )}
      {(p.format || p.gradient || p.alpha) && (
        <output
          style={{ '--bx-color-preview': format(value, end) }}
          ref={(el) =>
            effect(() => {
              el.defaultValue = format(value, end)
            })
          }
        />
      )}
      <input
        type="hidden"
        ref={(el) => {
          refs.field = el
          bindModelReset(el, model)
        }}
        name={p.name}
        value={value}
        disabled={p.disabled}
      />
    </span>
  )
}
export interface Branch extends Option {
  children?: Branch[]
}
export function Cascader(
  p: Control<string[]> & {
    options: Branch[]
    multiple?: boolean
    pathSeparator?: string
    loadChildren?: (branch: Branch, signal: AbortSignal) => Promise<Branch[]>
    placeholder?: string
    clearable?: boolean
    searchable?: boolean
    size?: 'sm' | 'md' | 'lg'
  },
) {
  const local = useText()
  const model = useValueModel<string[]>(p, p.defaultValue ?? [])
  const values = derived(() => model.value)
  let cache: Record<string, Branch[]> = {}
  let pending = false
  let failure = false
  let retry = 0
  function paths(list: Branch[], parents: Branch[] = []): Option[] {
    return list.flatMap((n) => {
      const path = [...parents, n]
      return n.children?.length
        ? paths(n.children, path)
        : [
            {
              label: path.map((x) => x.label).join(p.pathSeparator ?? ' / '),
              value: path.map((x) => encodeURIComponent(x.value)).join('/'),
              disabled: path.some((x) => x.disabled),
            },
          ]
    })
  }
  if (p.multiple)
    return (
      <span class="bx-cascade" onInput={compositeEdit} ref={(el) => bindModelReset(el, model)}>
        <Select
          multiple
          label={p.label ?? local('路径', 'Paths')}
          options={paths(p.options)}
          value={values}
          searchable={p.searchable}
          clearable={p.clearable}
          name={p.name}
          disabled={p.disabled}
          required={p.required}
          size={p.size}
          placeholder={p.placeholder}
          onUpdateValue={(v) => {
            model.value = v
          }}
        />
      </span>
    )
  // Resolve a restored path one parent at a time. A cached descendant is
  // usable only while every ancestor still exists and is enabled.
  const path = derived(() => {
    const levels: Branch[][] = [p.options]
    for (let i = 0; i < values.length; i++) {
      const node = levels[i].find((o) => o.value === values[i] && !o.disabled)
      if (!node) break
      const id = JSON.stringify(values.slice(0, i + 1))
      const children = node.children ?? cache[id]
      if (!children) return { levels, missing: { node, id } }
      if (!children.length) break
      levels.push(children)
    }
    return { levels, missing: undefined }
  })
  effect(() => {
    void retry
    const load = p.loadChildren
    const missing = path.missing
    pending = false
    failure = false
    if (p.disabled || !load || !missing) return
    const { node, id } = missing
    const request = new AbortController()
    pending = true
    onCleanup(() => request.abort())
    load(node, request.signal)
      .then((list) => {
        if (!request.signal.aborted) cache = { ...cache, [id]: list }
      })
      .catch(() => {
        if (!request.signal.aborted) failure = true
      })
      .finally(() => {
        if (!request.signal.aborted) pending = false
      })
  })
  return (
    <span class="bx-cascade" onInput={compositeEdit} ref={(el) => bindModelReset(el, model)}>
      {pending && <span class="bx-spinner" role="status" />}
      {failure && (
        <button type="button" onClick={() => retry++}>
          {local('重试', 'Retry')}
        </button>
      )}
      {(pending || failure) && !p.disabled && (
        <select
          class="bx-visually-hidden"
          tabindex="-1"
          aria-label={p.label}
          ref={(el) =>
            effect(() =>
              el.setCustomValidity(
                pending
                  ? local('请等待选项加载完成', 'Wait for options to load.')
                  : local('请重试加载选项', 'Retry loading options.'),
              ),
            )
          }
        />
      )}
      {path.levels.map((options, i) => (
        <Select
          label={(p.label ?? local('层级', 'Level')) + ' ' + (i + 1)}
          name={p.name}
          required={p.required}
          disabled={p.disabled}
          options={options}
          clearable={p.clearable}
          searchable={p.searchable}
          size={p.size}
          value={values[i] ?? ''}
          placeholder={p.placeholder ?? local('请选择', 'Select')}
          onUpdateValue={(v) => {
            model.value = v ? [...values.slice(0, i), v] : values.slice(0, i)
          }}
        />
      ))}
    </span>
  )
}
export function Transfer(p: Control<string[]> & { options: Option[]; titles?: [string, string] }) {
  const local = useText()
  const group = useButtonChoices(p, () => true)
  const selected = derived(() => group.selected.value)
  function move(key: string) {
    group.update(selected.includes(key) ? selected.filter((v) => v !== key) : [...selected, key])
  }
  return (
    <div
      class="bx-transfer"
      ref={group.connect}
      role="group"
      aria-label={p.label}
    >
      {[false, true].map((right) => (
        <div>
          <strong>
            {p.titles?.[right ? 1 : 0] ??
              (right ? local('已选', 'Selected') : local('可选', 'Available'))}
          </strong>
          {p.options
            .filter((o) => selected.includes(o.value) === right)
            .map((o) => (
              <button
                type="button"
                disabled={p.disabled || o.disabled}
                onClick={() => move(o.value)}
              >
                {right && <LeftIcon size={14} />}
                {o.label}
                {!right && <RightIcon size={14} />}
              </button>
            ))}
        </div>
      ))}
      {group.field()}
    </div>
  )
}
let suggestSeq = 0
export function AutoComplete(
  p: Control<string> & { items: string[]; placeholder?: string; limit?: number },
) {
  const model = useValueModel(p, p.defaultValue ?? '')
  let open = false
  let index = 0
  const id = 'bx-suggestions-' + ++suggestSeq
  const text = derived(() => model.value)
  const list = derived(() =>
    p.items.filter((s) => s.toLowerCase().includes(text.toLowerCase())).slice(0, p.limit ?? 6),
  )
  const refs = {} as { input: HTMLInputElement }
  effect(() => {
    if (p.disabled) {
      open = false
      index = 0
    }
  })
  function choose(s: string) {
    if (p.disabled || !open) return
    refs.input.value = s
    refs.input.dispatchEvent(new Event('input', { bubbles: true }))
    open = false
  }
  function key(e: KeyboardEvent) {
    if (p.disabled || e.isComposing) return
    if (e.key === 'Escape' || e.key === 'Tab') {
      if (open && e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
      }
      open = false
      return
    }
    if (!list.length) return
    if (e.key === 'Enter' && open) {
      e.preventDefault()
      choose(list[index] ?? list[0])
    }
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault()
      index = open ? (index + (e.key === 'ArrowUp' ? -1 : 1) + list.length) % list.length : 0
      open = true
      nextTick().then(() =>
        document.getElementById(id + '-' + index)?.scrollIntoView({ block: 'nearest' }),
      )
    }
  }
  return (
    <span class="bx-input bx-suggest">
      <SearchIcon size={16} />
      <input
        ref={(el) => {
          refs.input = el
          bindText(el, model, {
            onCommit: () => {
              index = 0
              open = !p.disabled
            },
            onReset: () => {
              index = 0
              open = false
            },
          })
        }}
        role="combobox"
        aria-expanded={open && list.length > 0}
        aria-autocomplete="list"
        aria-controls={open && list.length ? id : undefined}
        aria-activedescendant={open && list.length ? id + '-' + index : undefined}
        aria-label={p.label ?? p.placeholder}
        name={p.name}
        required={p.required}
        disabled={p.disabled}
        placeholder={p.placeholder}
        autocomplete="off"
        onClick={() => (open = !p.disabled)}
        onFocus={() => (open = !p.disabled)}
        onKeyDown={key}
      />
      {open && list.length > 0 && (
        <span
          id={id}
          class="bx-select-panel"
          role="listbox"
          popover="manual"
          ref={(el) => attachMenu(el, refs.input.parentElement!, () => (open = false))}
          onMouseDown={(e: MouseEvent) => e.preventDefault()}
        >
          {list.map((s, i) => (
            <span
              role="option"
              id={id + '-' + i}
              aria-selected={index === i}
              onPointerMove={() => (index = i)}
              onClick={() => choose(s)}
            >
              {s}
            </span>
          ))}
        </span>
      )}
    </span>
  )
}
export function PinInput(
  p: Control<string> & { length?: number; mask?: boolean; onComplete?: (code: string) => void },
) {
  const local = useText()
  const model = useValueModel(p, p.defaultValue ?? '')
  const length = derived(() => clamp(p.length ?? 4, 1, 12))
  const code = derived(() => model.value)
  // The native input keeps keyboard, paste and autofill behaviour. Mirror its
  // selection in the visible cells because the input itself is transparent.
  let start = -1
  let end = -1
  const position = derived(() => (start < 0 ? code.length : Math.min(start, code.length)))
  const active = derived(() => Math.min(position, length - 1))
  const side = derived(() => (position >= length ? 'after' : position < code.length ? 'before' : ''))
  function readSelection(input: HTMLInputElement) {
    if (!input.matches(':focus')) return
    start = input.selectionStart ?? input.value.length
    end = input.selectionEnd ?? start
  }
  function place(input: HTMLInputElement, event: MouseEvent) {
    // Native text is packed together, whereas the cells can stretch across a form.
    if (event.detail !== 1 || event.shiftKey || input.selectionStart !== input.selectionEnd) return
    const rtl = getComputedStyle(input.parentElement!).direction === 'rtl'
    let pos = 0
    for (let cell = input.nextElementSibling; cell && pos < input.value.length; cell = cell.nextElementSibling) {
      const rect = cell.getBoundingClientRect()
      const offset = event.clientX - (rect.left + rect.width / 2)
      if (rtl ? offset > 0 : offset < 0) break
      pos++
    }
    input.setSelectionRange(pos, pos)
    readSelection(input)
  }
  function accept(input: HTMLInputElement) {
    const next = input.value.replace(/[^0-9]/g, '').slice(0, length)
    const before = model.value
    try {
      model.value = next
    } finally {
      if (input.value !== model.value) input.value = model.value
      readSelection(input)
    }
    if (next !== before && next === model.value && next.length === length)
      p.onComplete?.(next)
  }
  return (
    <label class="bx-pin-input">
      <input
        aria-label={p.label ?? local('验证码', 'Verification code')}
        type={p.mask ? 'password' : 'text'}
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength={length}
        minlength={length}
        pattern={'[0-9]{' + length + '}'}
        required={p.required}
        name={p.name}
        disabled={p.disabled}
        value={code}
        ref={(el) => {
          const sync = () => readSelection(el)
          el.addEventListener('selectionchange', sync)
          onCleanup(() => el.removeEventListener('selectionchange', sync))
          bindInputReset(el, model, (v) => v, sync)
          registerField(el, () => {
            if (el.value !== model.value) accept(el)
          })
        }}
        onFocus={(e) => readSelection(e.currentTarget)}
        onBlur={() => {
          start = -1
          end = -1
        }}
        onKeyUp={(e) => readSelection(e.currentTarget)}
        onClick={(e) => place(e.currentTarget, e)}
        onPaste={(e: ClipboardEvent) => {
          const input = e.currentTarget as HTMLInputElement
          const source = e.clipboardData?.getData('text/plain')
          if (!source || !/[\s-]/.test(source) || !/^[-\s\d]+$/.test(source)) return
          const digits = source.replace(/\D/g, '')
          if (!digits) return
          // Strip formatting before maxlength would discard the final digits.
          e.preventDefault()
          const start = input.selectionStart ?? 0
          const end = input.selectionEnd ?? start
          const room = length - (input.value.length - (end - start))
          if (room <= 0) return
          input.setRangeText(digits.slice(0, room), start, end, 'end')
          input.dispatchEvent(new Event('input', { bubbles: true }))
        }}
        onInput={(e) => accept(e.currentTarget)}
        onChange={(e) => accept(e.currentTarget)}
      />
      {Array.from({ length }, (_, i) => i).map((i) => (
        <span
          aria-hidden="true"
          data-active={i === active ? side : undefined}
          data-selected={i >= start && i < end ? '' : undefined}
        >
          {code[i] ? (p.mask ? '•' : code[i]) : ''}
        </span>
      ))}
    </label>
  )
}
export function TagInput(
  p: Control<string[]> & { placeholder?: string; max?: number; splitOnPaste?: boolean },
) {
  const local = useText()
  const model = useValueModel<string[]>(p, p.defaultValue ?? [])
  const tags = derived(() => model.value)
  const refs = {} as { input: HTMLInputElement }
  function update(next: string[]) {
    const previous = model.value
    model.value = next
    notifyFieldChange(refs.input, model, previous)
  }
  // Only committed tags have a name in FormData. Don't silently drop a pending tag.
  function validateDraft(input: HTMLInputElement) {
    if (p.name && input.form)
      input.setCustomValidity(
        input.value.trim()
          ? local('请先按回车确认标签', 'Press Enter to confirm the tag first.')
          : '',
      )
  }
  function clearDraft(input: HTMLInputElement) {
    input.value = ''
    validateDraft(input)
  }
  function add(input: HTMLInputElement) {
    const key = input.value.trim()
    if (!key || tags.length >= (p.max ?? Infinity)) return
    if (!tags.includes(key)) update([...tags, key])
    clearDraft(input)
  }
  return (
    <span class="bx-chip-input">
      {tags.map((tag) => (
        <span class="bx-select-chip">
          <span>{tag}</span>
          <input type="hidden" name={p.name} value={tag} disabled={p.disabled} />
          <button
            type="button"
            aria-label={local('移除 ', 'Remove ') + tag}
            disabled={p.disabled}
            onClick={() => update(tags.filter((t) => t !== tag))}
          >
            <CloseIcon size={13} />
          </button>
        </span>
      ))}
      <input
        placeholder={
          tags.length >= (p.max ?? Infinity)
            ? ''
            : (p.placeholder ?? local('回车添加', 'Press Enter'))
        }
        aria-label={p.label ?? local('标签', 'Tags')}
        required={p.required && !tags.length}
        disabled={p.disabled}
        readonly={tags.length >= (p.max ?? Infinity)}
        ref={(input) => {
          refs.input = input
          onFormReset(
            input,
            () => {},
            () => {
              model.reset()
              input.value = ''
              input.setCustomValidity('')
            },
          )
        }}
        onInput={(e) => {
          validateDraft(e.currentTarget)
          if (!formEdits.has(e)) formEdits.set(e, 'draft')
        }}
        onPaste={(e: ClipboardEvent) => {
          const input = e.currentTarget as HTMLInputElement
          const text = e.clipboardData?.getData('text/plain')
          if (!p.splitOnPaste || input.readOnly || !text || !/[,\n，]/.test(text)) return
          e.preventDefault()
          const all =
            input.value.slice(0, input.selectionStart ?? 0) +
            text +
            input.value.slice(input.selectionEnd ?? 0)
          const values = all
            .split(/[,\r\n，]/)
            .map((n) => n.trim())
            .filter(Boolean)
          update([...new Set([...tags, ...values])].slice(0, p.max))
          clearDraft(input)
        }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.isComposing) return
          const input = e.target as HTMLInputElement
          if (e.key === 'Enter' && !input.value.trim() && input.form) return
          if (e.key === 'Enter' || e.key === ',' || e.key === '，') {
            e.preventDefault()
            add(input)
          } else if (e.key === 'Backspace' && !input.value && tags.length) update(tags.slice(0, -1))
        }}
      />
    </span>
  )
}

let mentionIndex = 0
export function Mentions(
  p: Control<string> & {
    options?: Option[]
    prefix?: string
    rows?: number
    placeholder?: string
    placement?: 'top' | 'bottom'
    clearable?: boolean
    readOnly?: boolean
    maxLength?: number
    showCount?: boolean
    autoSize?: boolean
    invalid?: boolean
    variant?: 'outline' | 'filled' | 'borderless'
    renderOption?: (option: Option) => Child
    loadOptions?: (query: string, signal: AbortSignal) => Promise<Option[]>
    onSelect?: (option: Option) => void
  },
) {
  const config = useConfig()
  const local = useText()
  const id = 'bx-mentions-' + ++mentionIndex
  const refs = {} as {
    input: HTMLTextAreaElement
    start: number
    end: number
    source: string
    prefix: string
  }
  const model = useValueModel(p, p.defaultValue ?? '')
  const text = derived(() => model.value)
  const prefix = derived(() => p.prefix || '@')
  let search: string | undefined
  let index = 0
  let results: Option[] = []
  let loading = false
  let failed = false
  effect(() => {
    const load = p.loadOptions,
      term = search
    failed = false
    loading = false
    if (!load || term == null) return
    const controller = new AbortController()
    loading = true
    const timer = setTimeout(async () => {
      try {
        const data = await load(term, controller.signal)
        if (!controller.signal.aborted) results = data
      } catch {
        if (!controller.signal.aborted) failed = true
      } finally {
        if (!controller.signal.aborted) loading = false
      }
    }, 160)
    onCleanup(() => {
      clearTimeout(timer)
      controller.abort()
    })
  })
  effect(() => {
    void text
    const auto = p.autoSize
    if (auto != null) nextTick().then(() => fitText(refs.input, auto))
  })
  const choices = derived(() =>
    search == null || loading || failed
      ? []
      : p.loadOptions
        ? results.filter((o) => !o.disabled)
        : (p.options ?? []).filter(
            (o) =>
              !o.disabled &&
              (o.label + ' ' + o.value).toLocaleLowerCase().includes(search!.toLocaleLowerCase()),
          ),
  )
  function stale() {
    return p.readOnly || p.disabled || text !== refs.source || prefix !== refs.prefix
  }
  effect(() => {
    if (search != null && stale()) search = undefined
  })
  effect(() => {
    if (index >= choices.length) index = 0
  })
  function detect() {
    if (p.readOnly || p.disabled) {
      search = undefined
      return
    }
    const el = refs.input,
      end = el.selectionStart
    const before = el.value.slice(0, end),
      start = before.lastIndexOf(prefix)
    const token = before.slice(start + prefix.length)
    if (
      start < 0 ||
      /\s/.test(token) ||
      end !== el.selectionEnd ||
      (start > 0 && /[\w.]/.test(before[start - 1]))
    ) {
      search = undefined
      return
    }
    refs.start = start
    refs.end = end
    refs.source = el.value
    refs.prefix = prefix
    search = token
    index = 0
  }
  function update(v: string) {
    refs.input.value = v
    refs.input.dispatchEvent(new Event('input', { bubbles: true }))
    return model.value === v
  }
  function insert(opt?: Option) {
    if (!opt || search == null || stale() || !choices.includes(opt)) return
    const el = refs.input
    const before = el.value.slice(0, refs.start) + prefix + opt.value + ' '
    const next = before + el.value.slice(refs.end)
    if (p.maxLength != null && next.length > p.maxLength) return
    search = undefined
    if (!update(next)) return
    p.onSelect?.(opt)
    nextTick().then(() => {
      el.focus()
      el.setSelectionRange(before.length, before.length)
      el.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }
  function handle(e: KeyboardEvent) {
    if (e.isComposing || search == null || stale()) return
    if (e.key === 'Escape' || e.key === 'Tab') {
      search = undefined
      if (e.key === 'Escape') {
        e.stopPropagation()
        e.preventDefault()
      }
      return
    }
    if (!choices.length) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      index = (index + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length
      nextTick().then(() =>
        document.getElementById(id + '-' + index)?.scrollIntoView({ block: 'nearest' }),
      )
    } else if (e.key === 'Enter') {
      e.preventDefault()
      insert(choices[index] ?? choices[0])
    }
  }
  return (
    <div class="bx-mentions" data-invalid={p.invalid ? '' : undefined} data-variant={p.variant}>
      <textarea
        rows={p.rows ?? 3}
        readonly={p.readOnly}
        maxlength={p.maxLength}
        aria-invalid={p.invalid}
        ref={(el) => {
          refs.input = el
          bindText(el, model, {
            onCommit: detect,
            onReset: () => {
              search = undefined
              index = 0
            },
          })
        }}
        disabled={p.disabled}
        required={p.required}
        name={p.name}
        placeholder={p.placeholder}
        aria-label={p.label ?? p.placeholder ?? (config.locale === 'en' ? 'Mention' : '提及')}
        aria-autocomplete="list"
        aria-controls={choices.length ? id : undefined}
        aria-activedescendant={choices.length ? id + '-' + index : undefined}
        onClick={detect}
        onKeyDown={handle}
        onKeyUp={(e) => {
          if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) detect()
        }}
        onBlur={() => {
          search = undefined
        }}
      />
      {(p.showCount || p.clearable) && (
        <div class="bx-mention-foot">
          {p.showCount && (
            <small>
              {text.length}
              {p.maxLength != null ? ' / ' + p.maxLength : ''}
            </small>
          )}
          {p.clearable && !!text && !p.readOnly && (
            <button
              type="button"
              disabled={p.disabled}
              onClick={() => {
                if (!update('')) return
                search = undefined
                refs.input.focus()
                nextTick().then(() =>
                  refs.input.dispatchEvent(new Event('change', { bubbles: true })),
                )
              }}
            >
              {local('清空', 'Clear')}
            </button>
          )}
        </div>
      )}
      {search != null && !p.disabled && !p.readOnly && (
        <div
          class="bx-select-panel"
          role="listbox"
          id={id}
          popover="manual"
          ref={(el) =>
            attachMenu(
              el,
              refs.input,
              () => {
                search = undefined
              },
              undefined,
              264,
              p.placement === 'top',
            )
          }
          onMouseDown={(e: MouseEvent) => e.preventDefault()}
        >
          {!choices.length && (
            <span class="bx-select-empty" role="status">
              {loading
                ? local('正在加载', 'Loading')
                : failed
                  ? local('加载失败，请重新输入', 'Could not load. Type to retry.')
                  : local('暂无匹配项', 'No results')}
            </span>
          )}
          {choices.map((o, i) => (
            <div
              role="option"
              id={id + '-' + i}
              aria-selected={i === index}
              onPointerMove={() => {
                index = i
              }}
              onClick={() => insert(o)}
            >
              {p.renderOption ? p.renderOption(o) : o.label}
              <small>
                {prefix}
                {o.value}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
