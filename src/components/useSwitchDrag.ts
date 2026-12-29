import { useLayoutEffect, useRef, type PointerEvent } from 'react'

type Drag = {
  button: HTMLButtonElement
  id: number
  x: number
  y: number
  travel: number
  from: number
  sliding: boolean
  listeners: AbortController
}

type SwitchDrag = {
  checked: boolean
  enabled: boolean
  onChange: (on: boolean) => void
  parts: (button: HTMLButtonElement) => { track: HTMLElement; thumb: Element }
  hold?: (button: HTMLButtonElement) => void
  release?: (button: HTMLButtonElement, cancel: boolean) => void
}

const clamp = (value: number) => Math.max(0, Math.min(1, value))

/** Preview on the thumb only. A tap keeps its native click, a drag commits once on release. */
export function useSwitchDrag({ checked, enabled, onChange, parts, hold, release }: SwitchDrag) {
  const drag = useRef<Drag | null>(null)
  const consumed = useRef(false)
  function finish(cancel = false) {
    const g = drag.current
    if (!g) return
    drag.current = null
    g.listeners.abort()
    consumed.current = cancel || g.sliding
    delete g.button.dataset.sliding
    g.button.style.removeProperty('--progress')
    if (g.button.hasPointerCapture(g.id)) g.button.releasePointerCapture(g.id)
    release?.(g.button, cancel)
  }
  useLayoutEffect(() => () => finish(true), [enabled, checked])

  function start(e: PointerEvent<HTMLButtonElement>) {
    const button = e.currentTarget
    if (!e.isPrimary || e.button !== 0 || drag.current || button.matches(':disabled')) return
    consumed.current = false
    const { track: rail, thumb: knob } = parts(button)
    const track = rail.getBoundingClientRect()
    const thumb = knob.getBoundingClientRect()
    // Use the same travel as the CSS transform, in screen pixels even on a scaled plan.
    const distance = parseFloat(getComputedStyle(rail).getPropertyValue('--switch-travel'))
    const travel = distance * (track.width / rail.offsetWidth)
    if (!Number.isFinite(travel) || travel <= 0) return
    // Read the moving thumb rather than the last value when a transition is interrupted.
    // An enlarged target can be grabbed outside the painted rail without jumping.
    const from = 0.5 + (thumb.x + thumb.width / 2 - track.x - track.width / 2) / travel
    const listeners = new AbortController()
    drag.current = {
      button,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      travel,
      from: clamp(from),
      sliding: false,
      listeners,
    }
    button.setPointerCapture(e.pointerId)
    const view = button.ownerDocument.defaultView!
    view.addEventListener('blur', () => finish(true), { signal: listeners.signal })
    view.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          finish(true)
        }
      },
      { signal: listeners.signal, capture: true },
    )
    if (enabled) hold?.(button)
  }

  function move(e: PointerEvent<HTMLButtonElement>, end: boolean) {
    const g = drag.current
    if (!g || g.id !== e.pointerId) return
    const x = e.clientX - g.x,
      y = e.clientY - g.y
    if (g.button.matches(':disabled')) return finish(true)
    if (!g.sliding && Math.hypot(x, y) >= 4) {
      if (Math.abs(x) <= Math.abs(y)) return finish(true)
      g.sliding = true
      if (enabled && !end) g.button.dataset.sliding = ''
    }
    const position = clamp(g.from + x / g.travel)
    if (end) {
      const commit = enabled && g.sliding && Math.abs(x) > Math.abs(y)
      finish()
      const next = position > 0.5
      if (commit && position !== 0.5 && next !== checked) onChange(next)
    } else if (enabled && g.sliding) {
      g.button.style.setProperty('--progress', String(position))
    }
  }
  function cancel(e: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id === e.pointerId) finish(true)
  }
  return {
    drag,
    consumed,
    finish,
    events: {
      onPointerDown: start,
      onPointerMove: (e: PointerEvent<HTMLButtonElement>) => move(e, false),
      onPointerUp: (e: PointerEvent<HTMLButtonElement>) => move(e, true),
      onLostPointerCapture: cancel,
      onPointerCancel: cancel,
    },
  }
}
