import CalendarIcon from '@bingox/ui/icons/calendar'
import CloseIcon from '@bingox/ui/icons/close'
import DownIcon from '@bingox/ui/icons/down'
import LeftIcon from '@bingox/ui/icons/left'
import RightIcon from '@bingox/ui/icons/right'
import {
  compositeEdit,
  internalEdit,
  useValueModel,
  timeValue,
  bindInputReset,
  bindModelReset,
  onFormReset,
  notifyFieldChange,
} from './model'
import { useConfig } from './config'
import { derived, effect, nextTick } from 'bingox'
import { Select } from './select'
import type { Model, FieldProps } from './forms'
import { attachMenu } from './popup'

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (d: Date) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
function dateFor(day: string) {
  const d = new Date(day + 'T12:00:00')
  return Number.isFinite(+d) ? d : new Date()
}
function monthStart(day: string) {
  const d = dateFor(day)
  return new Date(d.getFullYear(), d.getMonth(), 1, 12)
}
function useChinese() {
  const config = useConfig()
  return () => (config.locale ?? document.documentElement.lang).startsWith('zh')
}
type DateProps = Model<string> & {
  min?: string
  max?: string
  disabled?: boolean
  label?: string
  weekStart?: 0 | 1
}
let counter = 0
export function Calendar(
  p: DateProps & {
    marked?: string[]
    disabledDate?: (day: string) => boolean
    week?: boolean
    range?: string[]
    onPreview?: (day: string) => void
  },
) {
  const zh = useChinese()
  const id = 'bx-cal-' + ++counter
  const today = iso(new Date())
  let current = p.defaultValue ?? ''
  const selected = derived(() => p.value ?? current)
  const clamp = (s: string) => (p.min && s < p.min ? p.min : p.max && s > p.max ? p.max : s)
  let cursor = clamp(selected || today)
  const first = derived(() => monthStart(cursor))
  const locale = derived(() => (zh() ? 'zh-CN' : 'en'))
  const label = derived(() => first.toLocaleDateString(locale, { year: 'numeric', month: 'long' }))
  const days = derived(() => {
    if (p.week) {
      const focused = dateFor(cursor)
      const start = focused.getDate() - ((focused.getDay() - (p.weekStart ?? 1) + 7) % 7)
      return Array.from(
        { length: 7 },
        (_, i) => new Date(focused.getFullYear(), focused.getMonth(), start + i, 12),
      )
    }
    const start = first.getDate() - ((first.getDay() - (p.weekStart ?? 1) + 7) % 7)
    return Array.from(
      { length: 42 },
      (_, i) => new Date(first.getFullYear(), first.getMonth(), start + i, 12),
    )
  })
  effect(() => {
    cursor = clamp(selected || today)
  })
  const isBlocked = (date: string) => clamp(date) !== date || !!p.disabledDate?.(date)
  const tabDay = derived(() =>
    isBlocked(cursor) ? days.map(iso).find((s) => !isBlocked(s)) : cursor,
  )
  function move(months: number) {
    const date = dateFor(cursor)
    const next = new Date(date.getFullYear(), date.getMonth() + months + 1, 0, 12)
    next.setDate(Math.min(date.getDate(), next.getDate()))
    cursor = clamp(iso(next))
  }
  function movePage(direction: number) {
    if (!p.week) return move(direction)
    const date = dateFor(cursor)
    date.setDate(date.getDate() + 7 * direction)
    cursor = clamp(iso(date))
  }
  function handle(e: KeyboardEvent) {
    const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (!delta && !['PageUp', 'PageDown'].includes(e.key)) return
    e.preventDefault()
    if (delta) {
      const d = dateFor(tabDay ?? cursor)
      d.setDate(d.getDate() + delta)
      for (let i = 0; i < 366 && clamp(iso(d)) === iso(d) && isBlocked(iso(d)); i++)
        d.setDate(d.getDate() + Math.sign(delta))
      if (!isBlocked(iso(d))) cursor = iso(d)
    } else movePage(e.key === 'PageUp' ? -1 : 1)
    nextTick().then(() => document.getElementById(id + tabDay)?.focus({ preventScroll: true }))
  }
  return (
    <div class="bx-calendar" role="group" aria-label={p.label ?? (zh() ? '日历' : 'Calendar')}>
      <div>
        <button
          type="button"
          disabled={p.disabled || !!(p.min && iso(p.week ? days[0] : first) <= p.min)}
          aria-label={p.week ? (zh() ? '上周' : 'Previous week') : zh() ? '上月' : 'Previous month'}
          onClick={() => movePage(-1)}
        >
          <LeftIcon size={15} />
        </button>
        <strong aria-live="polite">{label}</strong>
        <button
          type="button"
          disabled={
            p.disabled ||
            !!(
              p.max &&
              iso(p.week ? days[6] : new Date(first.getFullYear(), first.getMonth() + 1, 0)) >=
                p.max
            )
          }
          aria-label={p.week ? (zh() ? '下周' : 'Next week') : zh() ? '下月' : 'Next month'}
          onClick={() => movePage(1)}
        >
          <RightIcon size={15} />
        </button>
      </div>
      <section onKeyDown={handle}>
        {days.slice(0, 7).map((d) => (
          <small>{d.toLocaleDateString(locale, { weekday: 'narrow' })}</small>
        ))}
        {days.map((day) => (
          <button
            type="button"
            id={id + iso(day)}
            tabindex={tabDay === iso(day) ? 0 : -1}
            data-other={day.getMonth() !== first.getMonth() ? '' : undefined}
            data-mark={p.marked?.includes(iso(day)) ? '' : undefined}
            aria-label={iso(day)}
            aria-current={iso(day) === today ? 'date' : undefined}
            aria-pressed={p.range ? p.range.includes(iso(day)) : iso(day) === selected}
            data-range={
              p.range?.length === 2 && iso(day) > p.range[0] && iso(day) < p.range[1]
                ? ''
                : undefined
            }
            onPointerEnter={() => {
              if (!isBlocked(iso(day))) p.onPreview?.(iso(day))
            }}
            onFocus={() => p.onPreview?.(iso(day))}
            disabled={p.disabled || isBlocked(iso(day))}
            onClick={(event) => {
              const button = event.currentTarget
              const focused = document.activeElement === button
              const date = iso(day)
              if (p.value === undefined) current = date
              cursor = date
              p.onUpdateValue?.(date)
              // Rebuilding the date grid must not strand keyboard focus on body.
              if (focused)
                nextTick().then(() => {
                  if (document.activeElement === document.body && !button.isConnected)
                    document.getElementById(id + date)?.focus({ preventScroll: true })
                })
            }}
          >
            {day.getDate()}
          </button>
        ))}
      </section>
    </div>
  )
}
function periodValue(date: string, mode?: string) {
  if (!date) return ''
  const d = dateFor(date)
  if (mode === 'year') return date.slice(0, 4)
  if (mode === 'month') return date.slice(0, 7)
  if (mode === 'quarter') return date.slice(0, 4) + '-Q' + (1 + Math.floor(d.getMonth() / 3))
  if (mode === 'week') {
    const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
    utc.setUTCDate(utc.getUTCDate() + 4 - (utc.getUTCDay() || 7))
    const year = utc.getUTCFullYear()
    return year + '-W' + pad(Math.ceil(((+utc - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7))
  }
  return date
}
function periodDate(value: string) {
  if (/^\d{4}$/.test(value)) return value + '-01-01'
  if (/^\d{4}-\d{2}$/.test(value)) return value + '-01'
  if (/-Q[1-4]$/.test(value))
    return value.slice(0, 4) + '-' + pad(Number(value.slice(-1)) * 3 - 2) + '-01'
  if (/-W\d{2}$/.test(value)) {
    const d = dateFor(value.slice(0, 4) + '-01-04')
    d.setDate(5 - (d.getDay() || 7) + (Number(value.slice(-2)) - 1) * 7)
    return iso(d)
  }
  return value
}
export function DatePicker(
  p: PickerProps &
    Model<string> & {
      picker?: 'date' | 'year' | 'month' | 'week' | 'quarter'
      dates?: string[]
      onDatesChange?: (dates: string[]) => void
    },
) {
  const zh = useChinese()
  let open = false
  const model = useValueModel(p, p.defaultValue ?? '')
  const value = derived(() => model.value)
  const submitted = (v: string) => p.dates?.join(',') ?? v
  const refs = {} as { button: HTMLButtonElement; field: HTMLInputElement }
  function close() {
    open = false
    refs.button.focus({ preventScroll: true })
  }
  effect(() => {
    if (p.disabled) open = false
  })
  function pick(day: string) {
    if (p.disabled) return
    const previous = submitted(value)
    if (p.dates) {
      p.onDatesChange?.(
        !day
          ? []
          : p.dates.includes(day)
            ? p.dates.filter((d) => d !== day)
            : [...p.dates, day].sort(),
      )
    } else {
      model.value = periodValue(day, p.picker)
      close()
    }
    notifyFieldChange(
      refs.field,
      {
        get value() {
          return submitted(model.value)
        },
      },
      previous,
    )
  }
  function show() {
    if (p.disabled) return
    open = true
    nextTick().then(() =>
      refs.button.parentElement
        ?.querySelector<HTMLButtonElement>('.bx-calendar button[tabindex="0"]')
        ?.focus({ preventScroll: true }),
    )
  }
  return (
    <span
      class="bx-date"
      data-size={p.size}
      data-variant={p.variant}
      data-invalid={p.invalid ? '' : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation()
          e.preventDefault()
          close()
        }
      }}
    >
      <input
        tabindex="-1"
        aria-hidden="true"
        class="bx-proxy"
        ref={(el) => {
          refs.field = el
          bindInputReset(el, model, submitted, () => {
            open = false
          })
        }}
        name={p.name}
        value={submitted(value)}
        required={p.required}
        disabled={p.disabled}
        onFocus={() => refs.button.focus()}
      />
      <button
        type="button"
        ref={(el) => {
          refs.button = el
        }}
        class="bx-btn bx-btn-default"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={p.label ?? (value || p.placeholder)}
        aria-invalid={p.invalid}
        disabled={p.disabled}
        onClick={() => (open ? close() : show())}
      >
        <CalendarIcon size={16} />
        <span>
          {(p.dates ? p.dates.join(', ') : value && (p.formatDate?.(value) ?? value)) ||
            p.placeholder ||
            (zh() ? '选择日期' : 'Select date')}
        </span>
        <DownIcon size={15} />
      </button>
      {p.clearable && !!submitted(value) && (
        <button
          class="bx-clear-date"
          type="button"
          aria-label={zh() ? '清空日期' : 'Clear date'}
          disabled={p.disabled}
          onClick={() => pick('')}
        >
          <CloseIcon size={15} />
        </button>
      )}
      {open && (
        <span
          class="bx-float bx-date-panel"
          tabindex="-1"
          popover="manual"
          role="dialog"
          aria-label={p.label ?? (zh() ? '选择日期' : 'Select date')}
          ref={(el) =>
            attachMenu(
              el,
              refs.button.parentElement!,
              () => (open = false),
              294,
              348,
              p.placement === 'top',
            )
          }
        >
          <Calendar
            value={p.dates?.[0] ?? periodDate(value)}
            onUpdateValue={pick}
            disabledDate={p.disabledDate}
            marked={p.dates ?? p.marked}
            min={p.min}
            max={p.max}
            weekStart={p.weekStart}
          />
        </span>
      )}
    </span>
  )
}
export function TimePicker(
  p: Model<string> &
    FieldProps & {
      minuteStep?: number
      seconds?: boolean
      hour12?: boolean
      disabledHour?: (hour: number) => boolean
      disabledMinute?: (minute: number, hour: number) => boolean
    },
) {
  const zh = useChinese()
  const model = useValueModel(p, p.defaultValue ?? '00:00')
  const submitted = derived(() => timeValue(model.value, p.seconds))
  const parts = derived(() => submitted.split(':'))
  const labels = derived(() => (zh() ? ['时', '分', '秒'] : ['Hours', 'Minutes', 'Seconds']))
  function set(i: number, v: string) {
    const next = Array.from({ length: p.seconds ? 3 : 2 }, (_, n) =>
      n === i ? v : parts[n] || '00',
    ).join(':')
    model.value = next
  }
  function options(i: number) {
    const step = i === 1 ? Math.min(60, Math.max(1, Math.floor(p.minuteStep ?? 1))) : 1
    const values = Array.from({ length: Math.ceil((i ? 60 : 24) / step) }, (_, n) => pad(n * step))
    if (parts[i] && !values.includes(parts[i])) values.push(parts[i])
    return values.sort().map((v) => ({
      label:
        !i && p.hour12 ? String(Number(v) % 12 || 12) + ' ' + (Number(v) < 12 ? 'AM' : 'PM') : v,
      value: v,
      disabled:
        i === 0
          ? p.disabledHour?.(Number(v))
          : i === 1
            ? p.disabledMinute?.(Number(v), Number(parts[0]))
            : false,
    }))
  }
  return (
    <span
      class="bx-time"
      onInput={compositeEdit}
      ref={(el) => bindModelReset(el, model)}
      data-clock={p.hour12 ? '12' : undefined}
      role="group"
      aria-label={p.label ?? (zh() ? '时间' : 'Time')}
    >
      {labels.slice(0, p.seconds ? 3 : 2).map((label, i) => (
        <span>
          {i > 0 && ':'}
          <Select
            label={label}
            disabled={p.disabled}
            required={p.required}
            options={options(i)}
            value={parts[i] ?? '00'}
            onUpdateValue={(v) => set(i, v)}
          />
        </span>
      ))}
      <input type="hidden" name={p.name} disabled={p.disabled} value={submitted} />
    </span>
  )
}

type PickerProps = FieldProps & {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'outline' | 'filled' | 'borderless'
  placement?: 'top' | 'bottom'
  invalid?: boolean
  disabledDate?: (date: string) => boolean
  marked?: string[]
  formatDate?: (date: string) => string
  min?: string
  max?: string
  weekStart?: 0 | 1
  placeholder?: string
  clearable?: boolean
}
export type DateRange = [] | [string, string]
export type DatePreset = { label: string; value: [string, string] }
export function DateRangePicker(
  p: PickerProps &
    Model<DateRange> & {
      presets?: DatePreset[]
      separator?: string
      maxDays?: number
      needConfirm?: boolean
    },
) {
  const model = useValueModel<DateRange>(p, p.defaultValue ?? [])
  return (
    <DatePanel
      range={true}
      name={p.name}
      min={p.min}
      max={p.max}
      weekStart={p.weekStart}
      size={p.size}
      variant={p.variant}
      invalid={p.invalid}
      placement={p.placement}
      disabledDate={p.disabledDate}
      marked={p.marked}
      formatDate={p.formatDate}
      placeholder={p.placeholder}
      clearable={p.clearable}
      label={p.label}
      disabled={p.disabled}
      required={p.required}
      presets={p.presets}
      maxDays={p.maxDays}
      needConfirm={p.needConfirm}
      separator={p.separator}
      value={model.value}
      resetValue={model.resetValue[0] ?? ''}
      reset={model.reset}
      onPick={(dates) => {
        model.value = dates.length ? [dates[0], dates[1]] : []
      }}
    />
  )
}
export function DateTimePicker(
  p: PickerProps &
    Model<string> & {
      minuteStep?: number
      seconds?: boolean
      minTime?: string
      maxTime?: string
      defaultTime?: string
      showNow?: boolean
    },
) {
  const model = useValueModel(p, p.defaultValue ?? '')
  const value = derived(() => model.value)
  return (
    <DatePanel
      name={p.name}
      min={p.min}
      max={p.max}
      weekStart={p.weekStart}
      size={p.size}
      variant={p.variant}
      invalid={p.invalid}
      placement={p.placement}
      disabledDate={p.disabledDate}
      marked={p.marked}
      formatDate={p.formatDate}
      placeholder={p.placeholder}
      clearable={p.clearable}
      label={p.label}
      disabled={p.disabled}
      required={p.required}
      minuteStep={p.minuteStep}
      minTime={p.minTime}
      maxTime={p.maxTime}
      defaultTime={p.defaultTime}
      showNow={p.showNow}
      seconds={p.seconds}
      value={value ? [value] : []}
      resetValue={model.resetValue}
      reset={model.reset}
      onPick={(dates) => {
        model.value = dates[0] ?? ''
      }}
    />
  )
}
function DatePanel(
  p: PickerProps & {
    range?: boolean
    separator?: string
    maxDays?: number
    needConfirm?: boolean
    minTime?: string
    maxTime?: string
    defaultTime?: string
    showNow?: boolean
    value: string[]
    resetValue: string
    reset: () => void
    onPick: (dates: string[]) => void
    presets?: DatePreset[]
    minuteStep?: number
    seconds?: boolean
  },
) {
  const zh = useChinese()
  const refs = {} as { button: HTMLButtonElement; field: HTMLInputElement }
  let open = false
  let day = ''
  let start = ''
  let preview = ''
  let end = ''
  let time = ''
  const hint = derived(
    () =>
      p.placeholder ??
      (p.range
        ? zh()
          ? '选择日期范围'
          : 'Select range'
        : zh()
          ? '选择日期时间'
          : 'Date and time'),
  )
  const text = derived(() =>
    p.value
      .map((v) => {
        const [date, t] = v.split('T')
        return (p.formatDate?.(date) ?? date) + (t ? ' ' + t : '')
      })
      .join(p.separator ?? ' – '),
  )
  const interval = derived(() => (start ? [start, end || preview || start].sort() : p.value))
  const allowed = (v: string) =>
    !((p.min && v < p.min) || (p.max && v > p.max) || p.disabledDate?.(v))
  const tooLong = (a: string, b: string) =>
    !!p.maxDays && Math.abs(Date.parse(a) - Date.parse(b)) >= Math.max(1, p.maxDays) * 86400000
  const canApply = derived(
    () =>
      allowed(day) &&
      (!p.minTime || time.slice(0, 5) >= p.minTime) &&
      (!p.maxTime || time.slice(0, 5) <= p.maxTime),
  )
  function setNow() {
    const now = new Date()
    const step = Math.min(60, Math.max(1, Math.trunc(p.minuteStep ?? 1)))
    day = iso(now)
    time =
      pad(now.getHours()) +
      ':' +
      pad(Math.floor(now.getMinutes() / step) * step) +
      (p.seconds ? ':' + pad(now.getSeconds()) : '')
  }
  effect(() => {
    // Reopening always starts a new draft from the committed value.
    if (p.disabled) open = false
  })
  function selectRange(pair: string[]) {
    if (p.disabled || !open) return
    if (!p.needConfirm) commit(pair)
    else {
      start = pair[0]
      end = pair[1]
      day = start
    }
  }
  function close() {
    open = false
    refs.button.focus({ preventScroll: true })
  }
  function commit(dates: string[]) {
    if (p.disabled) return
    const previous = p.value
    p.onPick(dates)
    close()
    notifyFieldChange(refs.field, p, previous)
  }
  function show() {
    if (p.disabled) return
    const [d, t] = (p.value[0] ?? '').split('T')
    const today = iso(new Date())
    day =
      d ||
      (p.range ? '' : allowed(today) ? today : p.min && today < p.min ? p.min : (p.max ?? today))
    const base = t || p.defaultTime || p.minTime || '00:00'
    time = p.seconds ? (base.length === 5 ? base + ':00' : base) : base.slice(0, 5)
    start = ''
    end = ''
    preview = ''
    open = true
    nextTick().then(() =>
      refs.button.parentElement
        ?.querySelector<HTMLElement>('.bx-calendar button[tabindex="0"]')
        ?.focus({ preventScroll: true }),
    )
  }
  function select(v: string) {
    if (p.disabled || !open) return
    day = v
    if (!p.range) return
    if (start && !end) selectRange([start, v].sort())
    else {
      end = ''
      start = v
      preview = v
    }
  }
  return (
    <div
      class="bx-date bx-date-combo"
      data-size={p.size}
      data-variant={p.variant}
      data-invalid={p.invalid ? '' : undefined}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.stopPropagation()
          e.preventDefault()
          close()
        }
      }}
    >
      <input
        class="bx-proxy"
        aria-hidden="true"
        tabindex="-1"
        name={p.name}
        value={p.value[0] ?? ''}
        required={p.required}
        disabled={p.disabled}
        ref={(el) => {
          refs.field = el
          onFormReset(
            el,
            () => {
              el.defaultValue = p.resetValue
            },
            () => {
              open = false
              p.reset()
              el.value = p.value[0] ?? ''
            },
          )
        }}
        onFocus={() => refs.button.focus()}
      />
      {p.range && p.value[1] && (
        <input type="hidden" name={p.name} value={p.value[1]} disabled={p.disabled} />
      )}
      <button
        type="button"
        class="bx-btn bx-btn-default"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={p.label}
        aria-invalid={p.invalid}
        ref={(el) => {
          refs.button = el
        }}
        disabled={p.disabled}
        onClick={() => (open ? close() : show())}
      >
        <CalendarIcon size={16} />
        <span>{text || hint}</span>
        <DownIcon size={15} />
      </button>
      {p.clearable && text && (
        <button
          class="bx-clear-date"
          type="button"
          disabled={p.disabled}
          aria-label={zh() ? '清空' : 'Clear'}
          onClick={() => commit([])}
        >
          <CloseIcon size={15} />
        </button>
      )}
      {open && (
        <div
          role="dialog"
          popover="manual"
          aria-label={p.label ?? hint}
          class="bx-float bx-date-panel bx-combo-panel"
          onInput={internalEdit}
          onChange={internalEdit}
          ref={(el) =>
            attachMenu(
              el,
              refs.button.parentElement!,
              () => {
                open = false
              },
              310,
              455,
              p.placement === 'top',
            )
          }
        >
          {p.range && (
            <header aria-live="polite">
              {end
                ? interval.join(' – ')
                : start
                  ? zh()
                    ? '请选择结束日期'
                    : 'Choose end date'
                  : zh()
                    ? '请选择开始日期'
                    : 'Choose start date'}
            </header>
          )}
          <Calendar
            min={p.min}
            max={p.max}
            weekStart={p.weekStart}
            value={day}
            marked={p.marked}
            disabledDate={(v) => !!p.disabledDate?.(v) || !!(start && !end && tooLong(start, v))}
            onUpdateValue={select}
            range={p.range ? interval : undefined}
            onPreview={(v) => {
              if (start && !end) preview = v
            }}
          />
          {p.range ? (
            p.presets?.length || p.needConfirm ? (
              <footer>
                {p.presets?.map((item) => (
                  <button
                    type="button"
                    class="bx-btn bx-btn-default bx-sm"
                    disabled={!item.value.every(allowed) || tooLong(...item.value)}
                    onClick={() => selectRange([...item.value].sort())}
                  >
                    {item.label}
                  </button>
                ))}
                {p.needConfirm && (
                  <button
                    type="button"
                    class="bx-btn bx-btn-primary bx-sm"
                    disabled={!end}
                    onClick={() => commit(interval)}
                  >
                    {zh() ? '确定' : 'Apply'}
                  </button>
                )}
              </footer>
            ) : null
          ) : (
            <footer>
              {p.showNow && (
                <button
                  type="button"
                  class="bx-btn bx-btn-text bx-sm"
                  disabled={!allowed(iso(new Date()))}
                  onClick={setNow}
                >
                  {zh() ? '此刻' : 'Now'}
                </button>
              )}
              <TimePicker bind:value={time} seconds={p.seconds} minuteStep={p.minuteStep} />
              <button
                type="button"
                class="bx-btn bx-btn-primary bx-sm"
                disabled={!canApply}
                onClick={() => commit([day + 'T' + time])}
              >
                {zh() ? '确定' : 'Apply'}
              </button>
              {!canApply && (
                <small role="status">
                  {!allowed(day)
                    ? zh()
                      ? '请选择可用日期'
                      : 'Choose an available day'
                    : (zh() ? '可选时间 ' : 'Available ') +
                      (p.minTime ?? '00:00') +
                      ' – ' +
                      (p.maxTime ?? '23:59')}
                </small>
              )}
            </footer>
          )}
        </div>
      )}
    </div>
  )
}
