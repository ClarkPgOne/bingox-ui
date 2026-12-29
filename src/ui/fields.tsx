import { bindText, groupRequirements, onFormReset, useValueModel } from './model'
import { useText } from './config'
import { useConfig } from './config'
import { derived, effect, nextTick, onCleanup, signal, type Child } from 'bingox'
import { Checkbox, type FieldProps, type Model, type Option } from './forms'
import { Select } from './select'
import { Icon } from './icon'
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
export function InputNumber(p: Numeric & { suffix?: string; controls?: boolean }) {
  const local = useText()
  let current = p.defaultValue ?? p.min ?? 0
  const min = derived(() => p.min ?? -Infinity),
    max = derived(() => p.max ?? Infinity)
  const value = derived(() => clamp(p.value ?? current, min, max))
  const step = derived(() => Math.max(0.0000001, p.step ?? 1))
  const refs = {} as { input: HTMLInputElement }
  function update(n: number) {
    if (p.disabled || !Number.isFinite(n)) return
    current = clamp(Number(n.toFixed(10)), min, max)
    p.onUpdateValue?.(current)
  }
  function adjust(delta: number) {
    update(value + step * delta)
    nextTick().then(() => {
      refs.input.value = String(value)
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
          <Icon name="minus" size={15} />
        </button>
      )}
      <input
        ref={(el) => {
          refs.input = el
        }}
        type="number"
        aria-label={p.label ?? local('数量', 'Quantity')}
        name={p.name}
        required={p.required}
        disabled={p.disabled}
        value={value}
        min={p.min}
        max={p.max}
        step={step}
        onInput={(e) => {
          if (
            e.currentTarget.validity.valid &&
            e.currentTarget.value !== '' &&
            e.currentTarget.valueAsNumber !== value
          )
            update(e.currentTarget.valueAsNumber)
        }}
        onBlur={(e) => {
          if (e.currentTarget.value !== '') update(e.currentTarget.valueAsNumber)
          e.currentTarget.value = String(value)
        }}
      />
      {p.suffix && <small>{p.suffix}</small>}
      {p.controls !== false && (
        <button
          type="button"
          aria-label={local('增加', 'Increase')}
          disabled={p.disabled || value >= max}
          onClick={() => adjust(1)}
        >
          <Icon name="plus" size={15} />
        </button>
      )}
    </span>
  )
}
export function Slider(
  p: Numeric & { showValue?: boolean; unit?: string; vertical?: boolean; reverse?: boolean },
) {
  const local = useText()
  let current = p.defaultValue ?? p.min ?? 0
  const min = derived(() => p.min ?? 0),
    max = derived(() => p.max ?? 100)
  const value = derived(() => clamp(p.value ?? current, min, max))
  return (
    <label
      class="bx-slider"
      data-vertical={p.vertical ? '' : undefined}
      data-reverse={p.reverse ? '' : undefined}
    >
      <input
        type="range"
        aria-orientation={p.vertical ? 'vertical' : 'horizontal'}
        min={min}
        max={max}
        step={p.step ?? 1}
        name={p.name}
        value={value}
        aria-label={p.label ?? local('数值', 'Value')}
        disabled={p.disabled}
        style={{ '--bx-fill': (100 * (value - min)) / (max - min || 1) + '%' }}
        onInput={(e) => {
          current = e.currentTarget.valueAsNumber
          p.onUpdateValue?.(current)
        }}
      />
      {p.showValue !== false && (
        <output>
          {value}
          {p.unit}
        </output>
      )}
    </label>
  )
}
let scoreSeq = 0
export function Rate(p: Control<number> & { count?: number; heart?: boolean; readOnly?: boolean }) {
  const local = useText()
  const name = 'bx-rating-' + ++scoreSeq
  let current = p.defaultValue ?? 0
  let preview = 0
  const value = derived(() => p.value ?? current)
  const max = derived(() => clamp(Math.floor(p.count ?? 5), 1, 20))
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
            onChange={() => {
              current = n
              p.onUpdateValue?.(n)
            }}
          />
          <Icon name={p.heart ? 'heart' : 'star'} size={21} />
        </label>
      ))}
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
  function change(next: File[]) {
    for (const file of jobs.keys()) if (!next.includes(file)) dispose(file)
    for (const file of next)
      if (!jobs.has(file)) {
        const url =
          p.preview && file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
        jobs.set(file, { progress: 0, state: 'idle', url })
        void start(file)
      }
    files = next
    p.onFiles?.(next)
  }
  onCleanup(() => {
    for (const f of jobs.keys()) dispose(f)
  })
  let dragging = false
  const refs = {} as { input: HTMLInputElement }
  function set(next: File[]) {
    const data = new DataTransfer()
    next.forEach((file) => data.items.add(file))
    refs.input.files = data.files
    refs.input.dispatchEvent(new Event('change', { bubbles: true }))
  }
  function drop(e: DragEvent) {
    e.preventDefault()
    dragging = false
    if (p.disabled || !e.dataTransfer) return
    const allowed = p.accept
      ?.toLowerCase()
      .split(',')
      .map((s) => s.trim())
    const list = Array.from(e.dataTransfer.files).filter(
      (f) =>
        !allowed?.length ||
        allowed.some((s) =>
          s.startsWith('.')
            ? f.name.toLowerCase().endsWith(s)
            : s.endsWith('/*')
              ? f.type.startsWith(s.slice(0, -1))
              : f.type === s,
        ),
    )
    if (list.length) set(p.multiple ? list : list.slice(0, 1))
  }
  return (
    <div class="bx-upload">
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
            const reset = () => change([])
            queueMicrotask(() => {
              if (el.isConnected) el.form?.addEventListener('reset', reset)
            })
            onCleanup(() => el.form?.removeEventListener('reset', reset))
          }}
          type="file"
          name={p.name}
          required={p.required}
          accept={p.accept}
          multiple={p.multiple}
          disabled={p.disabled}
          onChange={(e) => {
            change(Array.from(e.currentTarget.files ?? []))
          }}
        />
        <Icon name="upload" size={17} />
        {p.label ?? local('选择文件', 'Choose files')}
      </label>
      {entries.map(({ file: f, job }, i) => (
        <div class="bx-upload-item">
          {job.url ? <img src={job.url} alt={f.name} /> : <Icon name="file" size={16} />}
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
            onClick={() => set(files.filter((_, j) => j !== i))}
          >
            <Icon name="close" size={14} />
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
  const model = useValueModel(p, p.defaultValue ?? [])
  const selected = derived(() => model.value)
  const keys = derived(() => p.options.filter((o) => !o.disabled).map((o) => o.value))
  const count = derived(() => keys.filter((key) => selected.includes(key)).length)
  function update(next: string[]) {
    model.value = next
  }
  return (
    <div
      class="bx-checks"
      ref={(el) => {
        groupRequirements.set(el, inherited)
        onFormReset(el, () => {}, model.reset)
      }}
      role="group"
      aria-label={p.label}
      data-vertical={p.vertical ? '' : undefined}
    >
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
      {p.options.map((o) => (
        <Checkbox
          card={p.card}
          name={p.name}
          inputValue={o.value}
          disabled={p.disabled || o.disabled}
          required={(p.required || inherited.value) && !count}
          value={selected.includes(o.value)}
          onUpdateValue={(checked) =>
            update(checked ? [...selected, o.value] : selected.filter((s) => s !== o.value))
          }
        >
          {o.label}
        </Checkbox>
      ))}
    </div>
  )
}
export function ColorPicker(p: Control<string> & { colors?: string[]; custom?: boolean }) {
  const local = useText()
  const colors = derived(
    () => p.colors ?? ['#1d5ecb', '#7852bd', '#bc3658', '#d97023', '#14765d', '#272c36'],
  )
  let current = p.defaultValue ?? colors[0] ?? '#1d5ecb'
  const value = derived(() => p.value ?? current)
  function pick(color: string) {
    current = color
    p.onUpdateValue?.(color)
  }
  return (
    <span role="group" aria-label={p.label ?? local('颜色', 'Color')} class="bx-colors">
      {colors.map((c) => (
        <button
          type="button"
          style={{ background: c }}
          aria-label={c}
          disabled={p.disabled}
          aria-pressed={c.toLowerCase() === value.toLowerCase()}
          onClick={() => pick(c)}
        >
          {c.toLowerCase() === value.toLowerCase() && <Icon name="check" size={16} />}
        </button>
      ))}
      {p.custom !== false && (
        <label>
          <Icon name="plus" size={15} />
          <input
            type="color"
            value={value}
            aria-label={local('自选颜色', 'Custom color')}
            disabled={p.disabled}
            onInput={(e) => pick(e.currentTarget.value)}
          />
        </label>
      )}
      <input type="hidden" name={p.name} value={value} disabled={p.disabled} />
    </span>
  )
}
export interface Branch extends Option {
  children?: Branch[]
}
export function Cascader(
  p: Control<string[]> & {
    options: Branch[]
    placeholder?: string
    clearable?: boolean
    searchable?: boolean
    size?: 'sm' | 'md' | 'lg'
  },
) {
  const local = useText()
  let current = p.defaultValue ?? []
  const values = derived(() => p.value ?? current)
  const levels = derived(() => {
    const lists: Branch[][] = []
    let options: Branch[] | undefined = p.options
    for (let i = 0; options?.length; i++) {
      lists.push(options)
      options = options.find((o) => o.value === values[i])?.children
    }
    return lists
  })
  return (
    <span class="bx-cascade">
      {levels.map((options, i) => (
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
            current = v ? [...values.slice(0, i), v] : values.slice(0, i)
            p.onUpdateValue?.(current)
          }}
        />
      ))}
    </span>
  )
}
export function Transfer(p: Control<string[]> & { options: Option[]; titles?: [string, string] }) {
  const local = useText()
  let current = p.defaultValue ?? []
  const selected = derived(() => p.value ?? current)
  function move(key: string) {
    current = selected.includes(key) ? selected.filter((v) => v !== key) : [...selected, key]
    p.onUpdateValue?.(current)
  }
  return (
    <div class="bx-transfer" role="group" aria-label={p.label}>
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
                {right && <Icon name="left" size={14} />}
                {o.label}
                {!right && <Icon name="right" size={14} />}
              </button>
            ))}
        </div>
      ))}
      {selected.map((key) => (
        <input type="hidden" name={p.name} disabled={p.disabled} value={key} />
      ))}
    </div>
  )
}
let suggestSeq = 0
export function AutoComplete(
  p: Control<string> & { items: string[]; placeholder?: string; limit?: number },
) {
  let current = p.defaultValue ?? ''
  let open = false
  let index = 0
  const id = 'bx-suggestions-' + ++suggestSeq
  const text = derived(() => p.value ?? current)
  const list = derived(() =>
    p.items.filter((s) => s.toLowerCase().includes(text.toLowerCase())).slice(0, p.limit ?? 6),
  )
  const refs = {} as { input: HTMLInputElement }
  function update(v: string) {
    current = v
    p.onUpdateValue?.(v)
    index = 0
  }
  function choose(s: string) {
    update(s)
    open = false
  }
  function key(e: KeyboardEvent) {
    if (e.isComposing) return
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
      <Icon name="search" size={16} />
      <input
        ref={(el) => {
          refs.input = el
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
        value={text}
        autocomplete="off"
        onClick={() => (open = true)}
        onFocus={() => (open = true)}
        onKeyDown={key}
        onInput={(e) => {
          update(e.currentTarget.value)
          open = true
        }}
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
  let current = p.defaultValue ?? ''
  const length = derived(() => clamp(p.length ?? 4, 1, 12))
  const code = derived(() => p.value ?? current)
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
        onInput={(e) => {
          const next = e.currentTarget.value.replace(/[^0-9]/g, '').slice(0, length)
          e.currentTarget.value = next
          current = next
          p.onUpdateValue?.(next)
          if (next.length === length) p.onComplete?.(next)
        }}
      />
      {Array.from({ length }, (_, i) => i).map((i) => (
        <span aria-hidden="true" data-active={i === code.length ? '' : undefined}>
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
  let current = p.defaultValue ?? []
  const tags = derived(() => p.value ?? current)
  function update(next: string[]) {
    current = next
    p.onUpdateValue?.(next)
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
    if (input.form)
      nextTick().then(() => input.dispatchEvent(new Event('input', { bubbles: true })))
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
            <Icon name="close" size={13} />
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
          const reset = () => input.setCustomValidity('')
          queueMicrotask(() => {
            if (input.isConnected) input.form?.addEventListener('reset', reset)
          })
          onCleanup(() => input.form?.removeEventListener('reset', reset))
        }}
        onInput={(e) => validateDraft(e.currentTarget)}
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
          } else if (e.key === 'Backspace' && !input.value) update(tags.slice(0, -1))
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
  const refs = {} as { input: HTMLTextAreaElement; start: number; end: number }
  let current = p.defaultValue ?? ''
  const text = derived(() => p.value ?? current)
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
    search = token
    index = 0
  }
  function update(v: string) {
    current = v
    p.onUpdateValue?.(v)
  }
  function insert(opt: Option) {
    const el = refs.input
    const before = el.value.slice(0, refs.start) + prefix + opt.value + ' '
    const next = before + el.value.slice(refs.end)
    if (p.maxLength != null && next.length > p.maxLength) return
    search = undefined
    update(next)
    p.onSelect?.(opt)
    nextTick().then(() => {
      el.focus()
      el.setSelectionRange(before.length, before.length)
      el.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }
  function handle(e: KeyboardEvent) {
    if (e.isComposing || search == null) return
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
      insert(choices[index])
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
        }}
        disabled={p.disabled}
        required={p.required}
        name={p.name}
        value={text}
        placeholder={p.placeholder}
        aria-label={p.label ?? p.placeholder ?? (config.locale === 'en' ? 'Mention' : '提及')}
        aria-autocomplete="list"
        aria-controls={choices.length ? id : undefined}
        aria-activedescendant={choices.length ? id + '-' + index : undefined}
        onInput={(e) => {
          update(e.currentTarget.value)
          detect()
        }}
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
                update('')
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
