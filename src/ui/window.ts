// Fixed-height rows let the scroll container represent the full dataset.
export function visibleRange(
  count: number,
  top: number,
  height: number,
  rowHeight: number,
  overscan = 3,
) {
  const size = Math.max(1, rowHeight)
  const first = Math.max(0, Math.min(Math.floor(top / size), count - Math.ceil(height / size)))
  const pad = Math.max(0, Math.floor(overscan))
  return {
    start: Math.max(0, first - pad),
    end: Math.min(count, first + Math.ceil(height / size) + 1 + pad),
  }
}
