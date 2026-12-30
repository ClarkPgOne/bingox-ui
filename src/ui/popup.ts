import { onCleanup } from 'bingox'

// Keep the popup in its theme subtree, but above clipping and stacking contexts.
export function attachMenu(
  menu: HTMLElement,
  trigger: HTMLElement,
  close: () => void,
  widthHint?: number,
  maxHeight = 264,
  preferTop = false,
  align: 'start' | 'center' | 'end' = 'start',
  offset = 6,
) {
  // WebKit may move focus to a focusable ancestor outside the popup on button presses.
  if (!menu.hasAttribute('tabindex')) menu.tabIndex = -1
  const events = new AbortController()
  const { signal } = events
  const outside = (e: Event) => {
    if (!e.composedPath().includes(trigger) && !e.composedPath().includes(menu)) close()
  }
  let anchor: DOMRect
  let frame = 0
  // A validation message or a recentered dialog can move the anchor without
  // resizing it. Only recalculate the menu geometry when its position changes.
  function trackPosition() {
    if (signal.aborted) return
    const rect = trigger.getBoundingClientRect()
    if (rect.left !== anchor.left || rect.top !== anchor.top) place()
    if (!signal.aborted) frame = requestAnimationFrame(trackPosition)
  }
  function place() {
    if (signal.aborted) return
    const rect = trigger.getBoundingClientRect()
    anchor = rect
    const width = document.documentElement.clientWidth
    const height = document.documentElement.clientHeight
    if (rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width) {
      close()
      return
    }
    const gap = Math.max(0, offset)
    const below = height - rect.bottom - gap - 8
    const above = rect.top - gap - 8
    menu.style.width = Math.min(widthHint ?? rect.width, width - 16) + 'px'
    // A narrow trigger can have a wider list. Clamp using the rendered width.
    const size = menu.offsetWidth
    const max = Math.min(maxHeight, menu.scrollHeight + 2)
    const flip = preferTop ? above >= max || above > below : below < max && above > below
    menu.style.maxHeight = Math.max(0, Math.min(maxHeight, flip ? above : below)) + 'px'
    const right =
      getComputedStyle(trigger).direction === 'rtl' ? align === 'start' : align === 'end'
    const x =
      align === 'center'
        ? rect.left + (rect.width - size) / 2
        : right
          ? rect.right - size
          : rect.left
    menu.style.left = Math.max(8, Math.min(x, width - size - 8)) + 'px'
    menu.style.top = (flip ? rect.top - gap - menu.offsetHeight : rect.bottom + gap) + 'px'
  }
  const resize = new ResizeObserver(place)
  queueMicrotask(() => {
    if (signal.aborted || !menu.isConnected) return
    menu.showPopover?.()
    place()
    if (signal.aborted) return
    frame = requestAnimationFrame(trackPosition)
    resize.observe(trigger)
    resize.observe(menu)
    window.addEventListener('resize', place, { signal })
    document.addEventListener('scroll', place, { capture: true, signal })
    document.addEventListener('pointerdown', outside, { capture: true, signal })
    document.addEventListener('focusin', outside, { signal })
  })
  onCleanup(() => {
    events.abort()
    cancelAnimationFrame(frame)
    resize.disconnect()
  })
}
