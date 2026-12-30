import LeftIcon from '@bingox/ui/icons/left'
import MinusIcon from '@bingox/ui/icons/minus'
import PlusIcon from '@bingox/ui/icons/plus'
import ResetIcon from '@bingox/ui/icons/reset'
import RightIcon from '@bingox/ui/icons/right'
import { derived, effect } from 'bingox'
import { useText } from './config'
import { Dialog } from './feedback'
import { Button } from './basic'
import { useValueModel } from './model'
import type { Model } from './forms'

export interface Picture {
  src: string
  alt: string
}
type GalleryProps = {
  images: Picture[]
  columns?: number
  ratio?: number
  gap?: number
  fit?: 'cover' | 'contain'
  captions?: boolean
  label?: string
  onSelect?: (index: number) => void
}
export function AspectRatioGallery(p: GalleryProps) {
  return (
    <div
      class="bx-photos"
      role="group"
      aria-label={p.label}
      style={{
        gridTemplateColumns:
          'repeat(' + Math.max(1, Math.floor(p.columns ?? 3)) + ', minmax(0,1fr))',
        gap: Math.max(0, p.gap ?? 8) + 'px',
      }}
    >
      {p.images.map((item, i) => (
        <figure>
          {p.onSelect ? (
            <button type="button" aria-label={item.alt} onClick={() => p.onSelect?.(i)}>
              <img
                loading="lazy"
                src={item.src}
                alt={item.alt}
                style={{ aspectRatio: String(p.ratio || 1.33), objectFit: p.fit ?? 'cover' }}
              />
            </button>
          ) : (
            <img
              loading="lazy"
              src={item.src}
              alt={item.alt}
              style={{ aspectRatio: String(p.ratio || 1.33), objectFit: p.fit ?? 'cover' }}
            />
          )}
          {p.captions && <figcaption>{item.alt}</figcaption>}
        </figure>
      ))}
    </div>
  )
}
export function ImagePreviewGroup(
  p: GalleryProps & Model<number> & { loop?: boolean; download?: boolean; initialZoom?: number },
) {
  const t = useText()
  const pos = useValueModel(p, p.defaultValue ?? 0)
  const current = derived(() => Math.max(0, Math.min(p.images.length - 1, pos.value)))
  const item = derived(() => p.images[current])
  let open = false,
    zoom = 1,
    rotate = 0
  effect(() => {
    if (!p.images.length) open = false
  })
  function reset() {
    zoom = Math.max(0.25, Math.min(4, p.initialZoom ?? 1))
    rotate = 0
  }
  function show(i: number) {
    if (!p.images.length) return
    if (p.loop === false && (i < 0 || i >= p.images.length)) return
    const target = (i + p.images.length) % p.images.length
    const previous = current
    pos.value = target
    // A refused navigation must not open the old item or reset its zoom.
    if (target !== previous && current === previous) return
    p.onSelect?.(current)
    reset()
    open = true
  }
  return (
    <div
      class="bx-preview-group"
      onKeyDown={(e: KeyboardEvent) => {
        if (open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault()
          show(current + (e.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <AspectRatioGallery
        images={p.images}
        columns={p.columns}
        fit={p.fit}
        label={p.label}
        gap={p.gap}
        ratio={p.ratio}
        captions={p.captions}
        onSelect={show}
      />
      {item && (
        <Dialog
          size="lg"
          title={current + 1 + ' / ' + p.images.length + ' · ' + item.alt}
          bind:open={open}
        >
          <div class="bx-viewer">
            <div>
              {open && (
                <img
                  src={item.src}
                  alt={item.alt}
                  style={{ transform: 'rotate(' + rotate + 'deg) scale(' + zoom + ')' }}
                />
              )}
            </div>
            <footer>
              <Button
                size="sm"
                variant="default"
                label={t('上一张', 'Previous')}
                icon={LeftIcon}
                disabled={p.loop === false && !current}
                onClick={() => show(current - 1)}
              />
              <Button
                size="sm"
                variant="default"
                label={t('缩小', 'Zoom out')}
                icon={MinusIcon}
                disabled={zoom <= 0.25}
                onClick={() => (zoom = Math.max(0.25, zoom - 0.25))}
              />
              <Button size="sm" variant="text" onClick={reset}>
                {Math.round(zoom * 100)}%
              </Button>
              <Button
                size="sm"
                variant="default"
                label={t('放大', 'Zoom in')}
                icon={PlusIcon}
                disabled={zoom >= 4}
                onClick={() => (zoom = Math.min(4, zoom + 0.25))}
              />
              <Button
                size="sm"
                variant="default"
                label={t('旋转', 'Rotate')}
                icon={ResetIcon}
                onClick={() => (rotate += 90)}
              />
              {p.download && (
                <a class="bx-btn bx-btn-soft bx-sm" href={item.src} download={item.alt}>
                  {t('下载', 'Download')}
                </a>
              )}
              <Button
                size="sm"
                variant="default"
                label={t('下一张', 'Next')}
                icon={RightIcon}
                disabled={p.loop === false && current === p.images.length - 1}
                onClick={() => show(current + 1)}
              />
            </footer>
          </div>
        </Dialog>
      )}
    </div>
  )
}

type Point = { label: string; value: number; color?: string }
// The chart is plain SVG. Each data point has a corresponding keyboard control.
export function Chart(p: {
  data: Point[]
  label: string
  type?: 'bar' | 'line' | 'area' | 'donut'
  color?: string
  unit?: string
  height?: number
  activeIndex?: number
  onSelect?: (point: Point, index: number) => void
}) {
  const t = useText()
  let index = 0
  const active = derived(() => {
    const selected = p.activeIndex ?? index
    return Math.min(Number.isInteger(selected) ? Math.max(0, selected) : 0, p.data.length - 1)
  })
  const rows = derived(() => p.data.map((d) => (Number.isFinite(d.value) ? d.value : 0)))
  const max = derived(() => Math.max(0, ...rows))
  const min = derived(() => Math.min(0, ...rows))
  const total = derived(() => rows.reduce((s, v) => s + Math.max(0, v), 0))
  const unit = derived(() => 300 / Math.max(1, p.data.length))
  const accent = derived(() => p.color ?? 'var(--bx-primary)')
  const ring = derived(() => {
    let sum = 0
    return p.data
      .map((d, i) => {
        const start = sum
        sum += (Math.max(0, rows[i]) / (total || 1)) * 100
        return (
          (d.color ?? ['var(--bx-primary)', '#0e997c', '#e3a135', '#a979d7', '#668995'][i % 5]) +
          ' ' +
          start +
          '% ' +
          sum +
          '%'
        )
      })
      .join(',')
  })
  function y(v: number) {
    return 108 - ((v - min) / (max - min || 1)) * 96
  }
  function x(i: number) {
    return unit * (i + 0.5)
  }
  const path = derived(() => rows.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' '))
  function select(i: number) {
    if (p.activeIndex === undefined) index = i
    p.onSelect?.(p.data[i], i)
  }
  return (
    <figure class="bx-chart" aria-label={p.label}>
      <figcaption>
        <strong>{p.label}</strong>
        {p.data[active] && (
          <output>
            {p.data[active].label} · {rows[active]}
            {p.unit}
          </output>
        )}
      </figcaption>
      {!p.data.length ? (
        <small>{t('暂无数据', 'No data')}</small>
      ) : p.type === 'donut' ? (
        <div
          class="bx-ring"
          style={{
            background: total ? 'conic-gradient(' + ring + ')' : 'var(--bx-line)',
            width: Math.max(68, p.height ?? 126) + 'px',
          }}
        >
          <strong>
            {total}
            {p.unit}
          </strong>
        </div>
      ) : (
        <svg
          viewBox="0 0 300 120"
          width="100%"
          height={p.height ?? 132}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {[12, 44, 76, 108].map((n) => (
            <path d={'M0 ' + n + 'H300'} stroke="var(--bx-line)" stroke-dasharray="3 3" />
          ))}
          <path d={'M0 ' + y(0) + 'H300'} stroke="var(--bx-stroke)" />
          {p.type === 'area' && (
            <path
              d={path + 'L' + x(rows.length - 1) + ' ' + y(0) + 'L' + x(0) + ' ' + y(0) + 'Z'}
              fill={accent}
              opacity=".13"
            />
          )}
          {p.type === 'line' || p.type === 'area' ? (
            <path d={path} stroke={accent} fill="none" stroke-width="2.5" stroke-linejoin="round" />
          ) : null}
          {rows.map((v, i) => (
            <g
              onClick={() => select(i)}
              onPointerEnter={() => {
                if (p.activeIndex === undefined) index = i
              }}
            >
              {p.type === 'line' || p.type === 'area' ? (
                <circle
                  cx={x(i)}
                  cy={y(v)}
                  r={active === i ? 4.7 : 3}
                  fill={p.data[i].color ?? accent}
                />
              ) : (
                <rect
                  x={i * unit + 0.2 * unit}
                  y={Math.min(y(v), y(0))}
                  width={unit * 0.6}
                  height={Math.abs(y(0) - y(v))}
                  rx="3"
                  fill={p.data[i].color ?? accent}
                  opacity={active === i ? 1 : 0.65}
                />
              )}
              <rect x={i * unit} y="0" width={unit} height="120" fill="transparent" />
            </g>
          ))}
        </svg>
      )}
      <div class="bx-chart-axis">
        {p.data.map((d, i) => (
          <button
            type="button"
            aria-label={d.label + ' ' + d.value + (p.unit ?? '')}
            aria-pressed={active === i}
            onClick={() => select(i)}
          >
            {d.label}
          </button>
        ))}
      </div>
    </figure>
  )
}
