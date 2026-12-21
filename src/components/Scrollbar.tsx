import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export type ScrollbarProps = {
  page?: boolean
  visibility?: 'hover' | 'always' | 'scroll' | 'system'
  minThumbSize?: number
  maxThumbRatio?: number
}

// A trackpad and a mouse can both produce "mouse" events. Measure the browser's
// own gutter instead. One native probe tracks changes for all mounted instances.
const subscribers = new Set<HTMLElement>()
let disposeProbe: (() => void) | undefined
let classic = false
function followSystem(layer: HTMLElement) {
  subscribers.add(layer)
  if (subscribers.size === 1) {
    const probe = document.createElement('div')
    probe.style.cssText =
      'position:fixed;top:0;left:0;width:100px;height:100px;overflow:scroll;scrollbar-width:auto;visibility:hidden;pointer-events:none;contain:strict'
    document.body.append(probe)
    const update = () => {
      classic = probe.offsetWidth > probe.clientWidth
      for (const node of subscribers) node.toggleAttribute('data-always', classic)
    }
    const observer = new ResizeObserver(update)
    observer.observe(probe)
    window.addEventListener('focus', update)
    update()
    disposeProbe = () => {
      observer.disconnect()
      window.removeEventListener('focus', update)
      probe.remove()
    }
  } else layer.toggleAttribute('data-always', classic)
  return () => {
    subscribers.delete(layer)
    if (!subscribers.size) {
      disposeProbe?.()
      disposeProbe = undefined
    }
  }
}

type Axis = 'x' | 'y'
const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max))

// Coordinates relative to the scrollport, including clipping by an outer scroller.
// A top-layer picker or dialog escapes the clips of its DOM ancestors.
function visibleBox(host: HTMLElement, page: boolean) {
  const viewport = window.visualViewport
  let left = viewport?.offsetLeft ?? 0,
    top = viewport?.offsetTop ?? 0,
    right = left + (viewport?.width ?? innerWidth),
    bottom = top + (viewport?.height ?? innerHeight)
  let horizontalEnd = right,
    x = 0,
    y = 0
  if (!page) {
    for (let node: HTMLElement | null = host; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      const rect = node.getBoundingClientRect()
      const l = rect.left + node.clientLeft,
        t = rect.top + node.clientTop
      if (node === host) {
        x = l
        y = t
      }
      if (node === host || style.overflowX !== 'visible') {
        left = Math.max(left, l)
        right = Math.min(right, l + node.clientWidth)
      }
      if (node === host || style.overflowY !== 'visible') {
        top = Math.max(top, t)
        bottom = Math.min(bottom, t + node.clientHeight)
      }
      // A nested horizontal rail must end before the outer vertical hit area.
      if (
        node !== host &&
        node.hasAttribute('data-ev-scroll-host') &&
        node.scrollHeight > node.clientHeight
      )
        horizontalEnd = Math.min(horizontalEnd, l + node.clientWidth - 14)
      if (node.matches('dialog[open]') || ('showPopover' in node && node.matches(':popover-open'))) break
    }
  }
  return {
    left: left - x,
    top: top - y,
    right: right - x,
    bottom: bottom - y,
    horizontalEnd: horizontalEnd - x,
  }
}

function createTrack(
  track: HTMLElement,
  axis: Axis,
  host: HTMLElement,
  min: number,
  ratio: number,
  sync: () => void,
) {
  const thumb = track.firstElementChild as HTMLElement
  const horizontal = axis === 'x'
  const size = horizontal ? 'width' : 'height'
  const coord = (e: PointerEvent) => (horizontal ? e.clientX : e.clientY)
  let range = 0,
    travel = 0,
    rtl = false
  let drag: { id: number; start: number; offset: number } | undefined

  function position() {
    return clamp(horizontal ? (rtl ? range + host.scrollLeft : host.scrollLeft) : host.scrollTop, range)
  }
  function move() {
    if (!range) return 0
    const current = position()
    const offset = (travel * current) / range
    thumb.style.transform = horizontal ? `translateX(${offset}px)` : `translateY(${offset}px)`
    // Safari can overscroll beyond the endpoints. Don't let the layer extend that range.
    return rtl ? current - range : current
  }
  function layout(
    left: number,
    top: number,
    length: number,
    viewport: number,
    extent: number,
    reverse: boolean,
  ) {
    rtl = reverse
    range = length > 0 ? Math.max(0, extent - viewport) : 0
    track.hidden = !range
    if (!range) return
    const natural = (length * viewport) / extent
    const thumbSize = Math.min(
      length - Math.min(8, length / 2),
      Math.max(min, Math.min(natural, length * ratio)),
    )
    travel = length - thumbSize
    track.style.left = left + 'px'
    track.style.top = top + 'px'
    track.style[size] = length + 'px'
    thumb.style[size] = thumbSize + 'px'
  }
  function seek(offset: number) {
    const next = clamp(offset, range)
    host.scrollTo(
      horizontal
        ? { left: rtl ? next - range : next, behavior: 'instant' }
        : { top: next, behavior: 'instant' },
    )
    // Keep the hit area under the pointer before the browser's next scroll event.
    sync()
  }
  function down(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary || !range) return
    event.preventDefault()
    event.stopPropagation()
    if (event.target !== thumb) {
      const bounds = track.getBoundingClientRect()
      const start = horizontal ? bounds.left : bounds.top
      const half = thumb.getBoundingClientRect()[size] / 2
      seek(((coord(event) - start - half) * range) / travel)
    }
    track.setPointerCapture(event.pointerId)
    drag = { id: event.pointerId, start: coord(event), offset: position() }
    track.setAttribute('data-dragging', '')
  }
  function pan(event: PointerEvent) {
    if (drag?.id !== event.pointerId || !range) return
    seek(drag.offset + ((coord(event) - drag.start) * range) / travel)
  }
  function release(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return
    drag = undefined
    track.removeAttribute('data-dragging')
  }
  track.addEventListener('pointerdown', down)
  track.addEventListener('pointermove', pan)
  track.addEventListener('lostpointercapture', release)
  track.addEventListener('pointercancel', release)
  return {
    layout,
    move,
    destroy() {
      track.removeEventListener('pointerdown', down)
      track.removeEventListener('pointermove', pan)
      track.removeEventListener('lostpointercapture', release)
      track.removeEventListener('pointercancel', release)
      track.removeAttribute('data-dragging')
    },
  }
}

/** Place last inside an existing scroll container, or mount once with page for the document. */
export function Scrollbar({
  page = false,
  visibility = 'hover',
  minThumbSize = 24,
  maxThumbRatio = 0.6,
}: ScrollbarProps) {
  const ref = useRef<HTMLSpanElement>(null)
  // Keep the first client render identical to server output before portaling.
  const [body, setBody] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (page && !body) {
      setBody(document.body)
      return
    }
    const layer = ref.current!
    const host = page ? document.documentElement : layer.parentElement!
    if (!window.ResizeObserver || getComputedStyle(layer).position === 'static') return
    host.setAttribute('data-ev-scroll-host', '')
    layer.toggleAttribute('data-always', visibility === 'always')
    const unsubscribe = visibility === 'system' ? followSystem(layer) : undefined
    const min = Number.isFinite(minThumbSize) ? Math.max(1, minThumbSize) : 24
    const ratio = Number.isFinite(maxThumbRatio) ? clamp(maxThumbRatio, 1) : 0.6
    const x = createTrack(layer.children[0] as HTMLElement, 'x', host, min, ratio, sync)
    const y = createTrack(layer.children[1] as HTMLElement, 'y', host, min, ratio, sync)
    let timer = 0,
      frame = 0
    const events = new AbortController()
    const options = { signal: events.signal, capture: true, passive: true }
    let revealOnScroll = visibility !== 'hover' || !matchMedia('(any-hover: hover)').matches
    if (visibility === 'hover') {
      // Listen on the scrollport, not just the thin track. Restoring a list's
      // saved position in a different pane must not flash its scrollbar.
      const pointer = (event: PointerEvent) => {
        revealOnScroll = event.pointerType === 'touch'
        layer.toggleAttribute('data-hovered', !revealOnScroll)
      }
      const leave = (event: PointerEvent | FocusEvent) => {
        if ('pointerType' in event && event.pointerType === 'touch') return
        layer.removeAttribute('data-hovered')
        layer.removeAttribute('data-scrolling')
      }
      host.addEventListener('pointerenter', pointer, { signal: events.signal })
      host.addEventListener('pointermove', pointer, options)
      host.addEventListener('pointerdown', pointer, options)
      host.addEventListener('pointerleave', leave, { signal: events.signal })
      host.addEventListener(
        'keydown',
        () => {
          revealOnScroll = true
        },
        options,
      )
      window.addEventListener('blur', leave, { signal: events.signal })
    }
    function sync() {
      const left = x.move(),
        top = y.move()
      if (!page) layer.style.transform = `translate(${left}px, ${top}px)`
    }
    function measure() {
      frame = 0
      // A previously translated overlay can itself keep a shrinking list scrollable.
      // Reset only for a fresh measurement, not on every scroll event.
      if (!page) layer.style.transform = 'none'
      const { left, top, right, bottom, horizontalEnd } = visibleBox(host, page)
      const style = getComputedStyle(host)
      const w = host.clientWidth,
        h = host.clientHeight
      const scrollable = (value: string) =>
        page ? !/hidden|clip/.test(value) : /auto|scroll/.test(value)
      const sw = scrollable(style.overflowX) ? host.scrollWidth : w
      const sh = scrollable(style.overflowY) ? host.scrollHeight : h
      const visible = right > left && bottom > top
      const width = visible ? Math.min(right - 4 - (sh > h ? 12 : 0), horizontalEnd) - left - 4 : 0
      const height = visible ? bottom - top - 8 - (sw > w ? 12 : 0) : 0
      x.layout(left + 4, bottom - 14, width, w, sw, style.direction === 'rtl')
      y.layout(right - 14, top + 4, height, h, sh, false)
      sync()
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    // A sliding panel can enter through a clipped edge without changing size.
    function settled(event: Event) {
      if (event.target instanceof Element && event.target.contains(host)) schedule()
    }
    function scroll(event: Event) {
      if (event.target === (page ? document : host)) {
        sync()
        if (!revealOnScroll || visibility === 'always') return
        layer.setAttribute('data-scrolling', '')
        clearTimeout(timer)
        timer = window.setTimeout(() => layer.removeAttribute('data-scrolling'), 750)
      } else if (!page && event.target instanceof Node && event.target.contains(host)) schedule()
    }
    const resize = new ResizeObserver(schedule)
    const content = page ? document.body : host
    const chain: HTMLElement[] = []
    function observe() {
      resize.disconnect()
      chain.length = 0
      for (let node: HTMLElement | null = content; node; node = node.parentElement) {
        chain.push(node)
        resize.observe(node)
      }
      for (const child of content.children) if (child !== layer) resize.observe(child)
    }
    function updateRows(records: MutationRecord[]) {
      // Rebuild after reparenting. Otherwise keep the observations for unchanged rows.
      if (chain.some((node, i) => node.parentElement !== (chain[i + 1] ?? null))) return observe()
      for (const record of records) {
        if (record.target !== content) continue
        for (const node of record.removedNodes) if (node instanceof Element) resize.unobserve(node)
        for (const node of record.addedNodes)
          if (node instanceof Element && node !== layer) resize.observe(node)
      }
    }
    const changes = new MutationObserver((records) => {
      if (records.some((record) => record.target === content && record.type === 'childList'))
        updateRows(records)
      schedule()
    })
    changes.observe(content, { childList: true, subtree: true, characterData: true })
    observe()
    measure()
    document.addEventListener('scroll', scroll, options)
    document.addEventListener('transitionend', settled, options)
    document.addEventListener('animationend', settled, options)
    window.addEventListener('resize', schedule, options)
    window.visualViewport?.addEventListener('resize', schedule, options)
    window.visualViewport?.addEventListener('scroll', schedule, options)
    return () => {
      changes.disconnect()
      resize.disconnect()
      unsubscribe?.()
      x.destroy()
      y.destroy()
      host.removeAttribute('data-ev-scroll-host')
      layer.removeAttribute('data-hovered')
      layer.removeAttribute('data-scrolling')
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      events.abort()
    }
  }, [page, body, visibility, minThumbSize, maxThumbRatio])
  const bars = (
    <span
      ref={ref}
      className="ev-scrollbars"
      aria-hidden="true"
      data-visibility={visibility}
      data-page={page || undefined}
      onClick={(e) => e.stopPropagation()}
    >
      {(['x', 'y'] as const).map((axis) => (
        <span className="ev-scrollbar" key={axis} data-axis={axis} hidden>
          <span className="ev-scrollbar-thumb" />
        </span>
      ))}
    </span>
  )
  if (page) return body && createPortal(bars, body)
  return bars
}
