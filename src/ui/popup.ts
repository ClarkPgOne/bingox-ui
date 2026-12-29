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
  function place() {
    const rect = trigger.getBoundingClientRect()
    const width = document.documentElement.clientWidth
    const height = document.documentElement.clientHeight
    if (rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width) {
      close()
      return
    }
    const gap = Math.max(0, offset)
    const below = height - rect.bottom - gap - 8
    const above = rect.top - gap - 8
    const size = Math.min(widthHint ?? rect.width, width - 16)
    menu.style.width = size + 'px'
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
    resize.observe(trigger)
    resize.observe(menu)
    window.addEventListener('resize', place, { signal })
    document.addEventListener('scroll', place, { capture: true, signal })
    document.addEventListener('pointerdown', outside, { capture: true, signal })
    document.addEventListener('focusin', outside, { signal })
  })
  onCleanup(() => {
    events.abort()
    resize.disconnect()
  })
}
