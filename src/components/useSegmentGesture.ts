import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { glassLens } from './sliderLens.js'

function measure(button: HTMLButtonElement) {
  const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = button
  return { button, x, y, w, h }
}
type Item = ReturnType<typeof measure>

// Use the actual buttons. A row can mix icons with text, and a second row
// can have a different number of items.
function hit(items: Item[], x: number, y: number) {
  const distance = (item: Item) =>
    Math.hypot(
      Math.max(item.x - x, 0, x - item.x - item.w),
      Math.max(item.y - y, 0, y - item.y - item.h),
    )
  return items.reduce((a, b) => (distance(a) <= distance(b) ? a : b))
}

// Interpolate across the two nearest centers so that dragging from a text
// label to a narrower icon does not make the edge jump.
function frame(items: Item[], item: Item, x: number) {
  const center = (i: Item) => i.x + i.w / 2
  const row = items.filter((i) => i.y === item.y)
  const b = row.findIndex((i) => center(i) >= x)
  if (b <= 0) return b === 0 ? row[0] : row[row.length - 1]
  const from = row[b - 1],
    to = row[b]
  const t = (x - center(from)) / (center(to) - center(from))
  return { x: from.x + t * (to.x - from.x), w: from.w + t * (to.w - from.w) }
}

export function useSegmentGesture() {
  const cancel = useRef<(() => void) | undefined>(undefined)
  const consumed = useRef(false)
  useLayoutEffect(() => () => cancel.current?.(), [])

  function press(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || event.defaultPrevented) return
    const group = event.currentTarget
    const pressed = (event.target as Element).closest('button')
    if (!pressed || pressed.parentElement !== group || !pressed.matches(':enabled')) return
    cancel.current?.()
    consumed.current = false
    const view = group.ownerDocument.defaultView!
    const items = Array.from(group.querySelectorAll<HTMLButtonElement>(':scope > button'), measure)
      .filter((item) => item.w && item.h)
      .sort((a, b) => a.x - b.x)
    const start = items.find((item) => item.button === pressed)
    if (!start) return
    const first = start.button
    const singleRow = items.every((item) => item.y === start.y)
    const rect = group.getBoundingClientRect()
    const width = group.offsetWidth
    const originX = group.clientLeft,
      originY = group.clientTop
    const sx = width / rect.width
    const sy = group.offsetHeight / rect.height
    const { pointerId, clientX, clientY } = event
    const grip = (clientX - rect.left) * sx - originX - start.x - start.w / 2
    const started = performance.now()
    const listeners = new AbortController()
    const opts = { signal: listeners.signal, capture: true }
    const style = group.style
    let timer: number | undefined
    let sliding = false
    let current = start
    let lens: string | undefined

    function show(item: Item, { x, w }: Pick<Item, 'x' | 'w'>) {
      // Keep the active lens here instead of reading back its SVG on every move.
      if (item !== current || !lens) {
        current = item
        style.setProperty('--segment-h', item.h + 'px')
        style.setProperty('--segment-y', item.y + 'px')
        const next = glassLens(group.ownerDocument, item.w + 12, item.h + 12, true)
        if (next !== lens) {
          lens = next
          style.setProperty('--segment-lens', lens)
        }
      }
      style.setProperty('--segment-x', x + 'px')
      style.setProperty('--segment-w', w + 'px')
      style.setProperty('--segment-glint', 48 - (24 * (x + w / 2)) / width + '%')
    }

    function reset() {
      listeners.abort()
      view.clearTimeout(timer)
      delete group.dataset.sliding
      delete group.dataset.pressing
      for (const key of ['x', 'y', 'w', 'h', 'lens', 'glint']) style.removeProperty('--segment-' + key)
      cancel.current = undefined
    }
    function abort() {
      consumed.current = true
      reset()
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== pointerId) return
      const dx = (e.clientX - clientX) * sx,
        dy = (e.clientY - clientY) * sy
      if (!sliding && Math.hypot(dx, dy) < 5) return
      if (!sliding) {
        if (Math.abs(dx) < Math.abs(dy) && (e.pointerType === 'touch' || singleRow)) {
          abort()
          return
        }
        sliding = true
        group.dataset.sliding = ''
        if (first.isConnected && e.isTrusted && e.buttons && !first.hasPointerCapture(pointerId))
          first.setPointerCapture(pointerId)
      }
      const x = (e.clientX - rect.left) * sx - originX
      const y = (e.clientY - rect.top) * sy - originY
      const item = hit(items, x, y)
      // Ease out the initial grab offset before reaching the next button.
      const center = x - grip * Math.max(0, 1 - Math.abs(dx) / 24)
      show(item, frame(items, item, center))
    }

    function end(e: PointerEvent) {
      if (e.pointerId !== pointerId) return
      move(e)
      if (listeners.signal.aborted) return
      listeners.abort()
      const target = current.button
      if (
        e.clientY < rect.top - 10 ||
        e.clientY > rect.bottom + 10 ||
        !first.matches(':enabled') ||
        !target.matches(':enabled') ||
        !target.offsetWidth ||
        target.parentElement !== group
      ) {
        abort()
        return
      }
      // On a tap the browser handles the native click. On a drag it would click
      // the capture owner, so activate the destination exactly once instead.
      consumed.current = sliding
      delete group.dataset.sliding
      for (const key of ['x', 'y', 'w', 'h']) style.removeProperty('--segment-' + key)
      timer = view.setTimeout(reset, Math.max(95, 225 - (performance.now() - started)))
      cancel.current = reset
      if (sliding && target.getAttribute('aria-pressed') !== 'true') {
        target.focus({ preventScroll: true })
        target.click()
      }
    }

    cancel.current = abort
    group.dataset.pressing = ''
    show(start, start)
    view.addEventListener('pointermove', move, opts)
    view.addEventListener('pointerup', end, opts)
    const interrupted = (e: PointerEvent) => {
      if (e.pointerId === pointerId) abort()
    }
    view.addEventListener('pointercancel', interrupted, opts)
    first.addEventListener('lostpointercapture', interrupted, opts)
    view.addEventListener('blur', abort, { signal: listeners.signal })
    view.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          abort()
        }
      },
      opts,
    )
  }
  return { press, consumed }
}
