import { useId, useLayoutEffect, useRef, type ReactElement, type RefObject } from 'react'
import { liquidFrame, mergeDuration, splitDuration } from './liquid.js'

export type LiquidSplitProps = {
  anchor: RefObject<HTMLElement | null>
  visible: boolean
  children: ReactElement
  className?: string
}

type Playback = { opening: boolean; time: number }

/** Only the skin and glyph move. Keep the native action in its final slot for
 * pointer and keyboard input, including while a split is still in flight. */
export function LiquidSplit({ anchor, visible, children, className = '' }: LiquidSplitProps) {
  const paintId = useId()
  const blend = useRef<SVGLinearGradientElement>(null)
  const slot = useRef<HTMLSpanElement>(null)
  const body = useRef<SVGGElement>(null)
  const cap = useRef<SVGPathElement>(null)
  const neck = useRef<SVGPathElement>(null)
  const drop = useRef<SVGEllipseElement>(null)
  const playback = useRef<Playback | null>(null)
  const target = useRef(visible)

  useLayoutEffect(() => {
    const host = slot.current!
    const source = anchor.current
    if (target.current === visible && !playback.current) return
    target.current = visible
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
    let frame = 0
    function clear() {
      cancelAnimationFrame(frame)
      quiet.removeEventListener('change', finish)
      window.removeEventListener('resize', finish)
      delete host.dataset.motion
      delete source?.dataset.liquidAnchor
      host.style.removeProperty('--liquid-source')
      host.style.removeProperty('--liquid-x')
      host.style.removeProperty('--liquid-alpha')
    }
    function finish() {
      playback.current = null
      clear()
    }
    if (!source || quiet.matches) {
      finish()
      return
    }
    const from = source.getBoundingClientRect()
    const to = host.getBoundingClientRect()
    const radius = from.height / 2
    const distance = to.left + to.width / 2 - (from.right - radius)
    if (
      !radius ||
      !to.width ||
      to.left < from.right ||
      Math.abs(from.top + radius - to.top - to.height / 2) > 3
    ) {
      finish()
      return
    }
    // Reverse on the same track, from the exact last painted frame. The next
    // uninterrupted action uses its own asymmetric split or merge track.
    const track = playback.current ?? { opening: visible, time: 0 }
    const end = track.opening ? splitDuration : mergeDuration
    const forward = visible === track.opening
    let previous = performance.now()
    const group = source.closest('.segments[data-indicator]')
    const plate = group && getComputedStyle(group, '::before')
    if (plate) host.style.setProperty('--liquid-source', plate.backgroundColor)
    const edge = source.offsetLeft + source.offsetWidth
    const diameter = Math.min(to.width, to.height)
    // Keep the selected fill on the anchor. The emerging action reaches its
    // normal toolbar color by the time the two surfaces separate.
    blend.current!.setAttribute('x1', String(radius * 0.8))
    blend.current!.setAttribute('x2', String(distance - diameter / 2))
    host.dataset.motion = visible ? 'split' : 'merge'
    source.dataset.liquidAnchor = visible ? 'split' : 'merge'
    // Cache only within this run. Reversals and resizes start with fresh geometry.
    let lastPose: ReturnType<typeof liquidFrame> | undefined
    let lastWidth: number | undefined
    let lastOrigin: number | undefined
    function paint(now: number) {
      const gap = Math.max(0, now - previous)
      previous = Math.max(previous, now)
      // Opening a canvas can block the main thread for the whole pinch-off.
      // Preserve the neck when rendering resumes, but skip stale animations.
      const pulling = track.opening && forward && track.time < 240
      const step = pulling ? Math.min(gap, 48) : gap
      track.time += forward ? step : -step
      if (gap > 1000 || (forward ? track.time >= end : track.time <= 0)) {
        finish()
        return
      }
      playback.current = track
      // Segments already animates a selection plate. Draw that one moving
      // capsule as the source so two options never look selected at once.
      const size = plate ? parseFloat(plate.width) : from.width
      const offset = plate ? new DOMMatrixReadOnly(plate.transform).m41 + size - edge : 0
      const width = size - from.height
      const origin = offset - distance
      const pose = liquidFrame(track.opening, track.time, radius, distance, diameter / 2)
      const { x, rx, ry, bridge, pulse, icon } = pose
      if (origin !== lastOrigin)
        body.current!.setAttribute('transform', `translate(${to.width / 2 + origin} ${to.height / 2})`)
      if (width !== lastWidth || pulse !== lastPose?.pulse)
        cap.current!.setAttribute(
          'd',
          `M${-width} ${-radius}H0A${radius + pulse} ${radius} 0 0 1 0 ${radius}H${-width}A${radius} ${radius} 0 0 1 ${-width} ${-radius}Z`,
        )
      if (bridge !== lastPose?.bridge) neck.current!.setAttribute('d', bridge)
      if (x !== lastPose?.x) drop.current!.setAttribute('cx', String(x))
      if (rx !== lastPose?.rx) drop.current!.setAttribute('rx', String(rx))
      if (ry !== lastPose?.ry) drop.current!.setAttribute('ry', String(ry))
      lastPose = pose
      lastOrigin = origin
      lastWidth = width
      host.style.setProperty('--liquid-x', x + origin + 'px')
      host.style.setProperty('--liquid-alpha', String(icon))
      frame = requestAnimationFrame(paint)
    }
    quiet.addEventListener('change', finish)
    window.addEventListener('resize', finish)
    paint(previous)
    return clear
  }, [visible, anchor])

  return (
    <span className={('ev-liquid ' + className).trim()} ref={slot} inert={!visible}>
      <svg aria-hidden="true" className="ev-liquid-surface" focusable="false">
        <defs>
          <linearGradient id={paintId} ref={blend} gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--liquid-source, var(--accent))" />
            <stop offset="1" stopColor="var(--liquid-action)" />
          </linearGradient>
        </defs>
        <g ref={body} fill={`url(#${paintId})`}>
          <path ref={cap} fill="var(--liquid-source, var(--accent))" />
          <path ref={neck} />
          <ellipse ref={drop} cy="0" />
        </g>
      </svg>
      {children}
    </span>
  )
}
