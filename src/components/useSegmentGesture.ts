import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { glassLens, segmentInk, segmentSmoothing } from './sliderLens.js'
import { segmentRail } from './segmentRail.js'

const holdDelay = 350
const fullGrowth = 13

function measure(button: HTMLButtonElement) {
  const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = button
  return { button, x, y, w, h }
}
type Item = ReturnType<typeof measure>

// Use the actual buttons. A row can mix icons with text, and a second row
// can have a different number of items.
function hit(items: Item[], x: number, y: number) {
  let best = Infinity
  let nearest = items[0]
  for (const item of items) {
    const distance = Math.hypot(
      Math.max(item.x - x, 0, x - item.x - item.w),
      Math.max(item.y - y, 0, y - item.y - item.h),
    )
    // As before, the first button wins a tie.
    if (distance === 0) return item
    if (distance < best) {
      best = distance
      nearest = item
    }
  }
  return nearest
}

// Interpolate across the two nearest centers so that dragging from a text
// label to a narrower icon does not make the edge jump.
function frame(row: Item[], x: number) {
  const center = (i: Item) => i.x + i.w / 2
  const b = row.findIndex((i) => center(i) >= x)
  if (b <= 0) return b === 0 ? row[0] : row[row.length - 1]
  const from = row[b - 1],
    to = row[b]
  const t = (x - center(from)) / (center(to) - center(from))
  return { x: from.x + t * (to.x - from.x), w: from.w + t * (to.w - from.w) }
}

export function useSegmentGesture() {
  const rail = useRef<SVGPathElement>(null)
  const softLeft = useRef<SVGFEFloodElement>(null)
  const softRight = useRef<SVGFEFloodElement>(null)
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
    const originX = group.clientLeft,
      originY = group.clientTop
    const width = group.offsetWidth
    const height = group.offsetHeight
    const sx = width / rect.width
    const sy = height / rect.height
    const { pointerId, clientX, clientY } = event
    const grip = (clientX - rect.left) * sx - originX - start.x - start.w / 2
    const started = performance.now()
    const listeners = new AbortController()
    const opts = { signal: listeners.signal, capture: true }
    const style = group.style
    const ink = view.matchMedia('(forced-colors: active), (prefers-reduced-transparency: reduce)')
      .matches
      ? undefined
      : segmentInk(group, start.h)
    const reduced = view.matchMedia('(prefers-reduced-motion: reduce)').matches
    const outline = ink && !reduced && singleRow && width > height ? rail.current : null
    let timer: number | undefined
    let sliding = false
    let current = start
    let lens: string | undefined
    let growth: number | undefined
    let lastX: number | undefined
    let lastWidth: number | undefined

    function show(item: Item, { x, w }: Pick<Item, 'x' | 'w'>, extra: number) {
      // Pointer capture keeps delivering moves beyond the rail, where the frame is clamped.
      if (item === current && extra === growth && x === lastX && w === lastWidth) return
      lastX = x
      lastWidth = w
      // Keep the active map here instead of reading back its pixels on every move.
      if (item !== current || extra !== growth) {
        current = item
        if (extra !== growth) {
          growth = extra
          style.setProperty('--segment-growth', extra + 'px')
        }
        style.setProperty('--segment-h', item.h + 'px')
        style.setProperty('--segment-y', item.y + 'px')
        const next = glassLens(group.ownerDocument, item.w + extra, item.h + extra, true)
        if (next !== lens) {
          lens = next
          style.setProperty('--segment-lens', lens)
        }
      }
      style.setProperty('--segment-x', x + 'px')
      style.setProperty('--segment-w', w + 'px')
      if (outline && extra === fullGrowth) {
        const center = originX + x + w / 2
        const track = segmentRail(
          width,
          height,
          center,
          w + extra,
          item.h + extra,
          segmentSmoothing.area,
        )
        outline.setAttribute('d', track.d)
        softLeft.current?.setAttribute('x', String(track.leftX))
        softRight.current?.setAttribute('x', String(track.rightX))
        softLeft.current?.setAttribute('width', String(track.band))
        softRight.current?.setAttribute('width', String(track.band))
      }
    }

    function reset() {
      listeners.abort()
      view.clearTimeout(timer)
      delete group.dataset.sliding
      delete group.dataset.pressing
      outline?.removeAttribute('d')
      if (ink) {
        delete group.dataset.ink
        style.removeProperty('--segment-ink')
        for (const { button } of items) {
          button.style.removeProperty('--button-x')
          button.style.removeProperty('--button-y')
        }
      }
      for (const key of ['x', 'y', 'w', 'h', 'growth', 'lens']) style.removeProperty('--segment-' + key)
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
        view.clearTimeout(timer)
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
      const row = singleRow ? items : items.filter((i) => i.y === item.y)
      show(item, frame(row, center), fullGrowth)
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
      // Relax the rail as the glass settles onto the chosen button.
      if (outline && growth === fullGrowth) {
        const center = originX + current.x + current.w / 2
        const track = segmentRail(width, height, center, current.w, current.h, segmentSmoothing.area)
        outline.setAttribute('d', track.d)
      }
      for (const key of ['x', 'y', 'w', 'h']) style.removeProperty('--segment-' + key)
      view.clearTimeout(timer)
      timer = view.setTimeout(reset, Math.max(95, 225 - (performance.now() - started)))
      cancel.current = reset
      if (sliding && target.getAttribute('aria-pressed') !== 'true') {
        target.focus({ preventScroll: true })
        target.click()
      }
    }

    cancel.current = abort
    if (ink) {
      style.setProperty('--segment-ink', ink)
      for (const { button, x, y } of items) {
        button.style.setProperty('--button-x', x + 'px')
        button.style.setProperty('--button-y', y + 'px')
      }
      group.dataset.ink = ''
    }
    group.dataset.pressing = ''
    // Keep the original tap size through release, even when the click changes selection.
    const tapGrowth = first.getAttribute('aria-pressed') === 'true' ? 3 : 6
    if (reduced) {
      // CSS keeps the glass at rest. Leave its refraction unchanged throughout the gesture.
      show(start, start, fullGrowth)
    } else {
      show(start, start, tapGrowth)
      timer = view.setTimeout(() => show(start, start, fullGrowth), holdDelay)
    }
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
  return { press, consumed, rail, softLeft, softRight }
}
