import { memo, useLayoutEffect, useRef, type CSSProperties, type PointerEvent, type Ref } from 'react'
import type { LucideIcon } from 'lucide-react'
import { PinDisc } from './PinDisc.js'
import { glassLens } from './sliderLens.js'

export type LightSwitchProps = {
  icon: LucideIcon
  label: string
  on: boolean
  variant: 'plan' | 'room'
  onChange: (on: boolean) => void
  disabled?: boolean
  className?: string
  style?: CSSProperties
  ref?: Ref<HTMLButtonElement>
}

/** A light switch that is already open, independent of canvas selection. */
export function LightSwitch(props: LightSwitchProps) {
  return <LightSwitchControl {...props} />
}

export type LightPinSelection = {
  selected: boolean
  onSelect: () => void
  deviceId?: string
}

type Gesture = {
  button: HTMLButtonElement
  id: number
  x: number
  y: number
  travel: number
  from: number
  axis?: 'x' | 'y'
  listeners: AbortController
}

const activationKeys = ['Enter', ' ']
const directionKeys = ['ArrowLeft', 'ArrowRight']

// Both uses keep one button mounted as the marker expands or folds back.
export function LightSwitchControl({
  icon: Glyph,
  label,
  on,
  variant,
  onChange,
  disabled,
  pin,
  className,
  style,
  ref,
}: LightSwitchProps & { pin?: LightPinSelection }) {
  const selected = pin?.selected ?? true
  const face = useRef<HTMLSpanElement>(null)
  const drag = useRef<Gesture | null>(null)
  const consumed = useRef(false)
  const press = useRef<{ el: HTMLButtonElement; start: number; timer?: number } | null>(null)
  const enabled = selected && !disabled

  function release(cancel = false) {
    const held = press.current
    if (!held) return
    window.clearTimeout(held.timer)
    // Match Slider's minimum visible press without delaying a tap's action.
    const remaining = 155 - (performance.now() - held.start)
    if (!cancel && remaining > 0) {
      held.timer = window.setTimeout(() => release(true), remaining)
      return
    }
    held.el.removeAttribute('data-pressing')
    press.current = null
  }
  function hold(el: HTMLButtonElement) {
    release(true)
    // Only a switch being operated needs a lens, even on a plan with many lights.
    if (!el.style.getPropertyValue('--pin-lens'))
      el.style.setProperty('--pin-lens', glassLens(el.ownerDocument, 26, 26))
    press.current = { el, start: performance.now() }
    el.setAttribute('data-pressing', '')
  }
  function finish(cancel = false) {
    const g = drag.current
    if (g) {
      drag.current = null
      g.listeners.abort()
      consumed.current = cancel || !!g.axis
      g.button.removeAttribute('data-sliding')
      g.button.style.removeProperty('--progress')
      if (g.button.hasPointerCapture(g.id)) g.button.releasePointerCapture(g.id)
    }
    release(cancel)
  }
  useLayoutEffect(() => () => finish(true), [pin?.deviceId, variant, selected, disabled])

  function start(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0 || drag.current || e.currentTarget.matches(':disabled')) return
    consumed.current = false
    const button = e.currentTarget
    const surface = face.current!
    const rect = surface.getBoundingClientRect()
    const thumb = surface.querySelector('.coin')!.getBoundingClientRect()
    // The 26 px travel scales with the 32 px face. The glass scales independently.
    const travel = rect.width * (26 / 32)
    const from = 0.5 + (thumb.x + thumb.width / 2 - rect.x - rect.width / 2) / travel
    const listeners = new AbortController()
    drag.current = {
      button,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      travel,
      from: Math.min(1, Math.max(0, from)),
      listeners,
    }
    button.setPointerCapture(e.pointerId)
    // Moving focus from another control to this button must not cancel the tap.
    window.addEventListener('blur', () => finish(true), { signal: listeners.signal })
    window.addEventListener(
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
    if (enabled) hold(button)
  }
  function move(e: PointerEvent<HTMLButtonElement>, end: boolean) {
    const g = drag.current
    if (!g || g.id !== e.pointerId) return
    const x = e.clientX - g.x,
      y = e.clientY - g.y
    if (!g.axis && Math.hypot(x, y) > 5) {
      g.axis = Math.abs(x) > Math.abs(y) ? 'x' : 'y'
      if (g.axis === 'y') release(true)
    }
    const position = Math.min(1, Math.max(0, g.from + x / g.travel))
    if (end) {
      const commit = enabled && g.axis === 'x' && Math.abs(x) > Math.abs(y)
      finish(g.axis === 'y')
      const next = position > 0.5
      if (commit && next !== on) onChange(next)
    } else if (enabled && g.axis === 'x') {
      g.button.setAttribute('data-sliding', '')
      g.button.style.setProperty('--progress', String(position))
    }
  }
  function cancel(e: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id === e.pointerId) finish(true)
  }

  return (
    <button
      type="button"
      ref={ref}
      className={[
        'canvas-pin light-switch',
        pin && 'light-pin',
        on && 'on',
        selected && 'picked',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      data-pin={pin?.deviceId}
      data-variant={variant}
      data-tip={label}
      aria-label={label}
      role={pin ? undefined : 'switch'}
      aria-checked={pin ? undefined : on}
      disabled={!pin && disabled}
      aria-expanded={pin?.selected}
      aria-current={pin?.selected || undefined}
      aria-pressed={pin?.selected ? on : undefined}
      aria-disabled={(pin?.selected && disabled) || undefined}
      onPointerDown={start}
      onPointerMove={(e) => move(e, false)}
      onPointerUp={(e) => move(e, true)}
      onLostPointerCapture={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => {
        if (drag.current) e.preventDefault()
      }}
      onKeyDown={(e) => {
        const direction = directionKeys.includes(e.key)
        if (direction && selected) {
          e.preventDefault()
          e.stopPropagation()
        } else if (!activationKeys.includes(e.key)) return
        if (e.repeat || drag.current) {
          e.preventDefault()
          return
        }
        if (!enabled) return
        hold(e.currentTarget)
        if (direction && on !== (e.key === 'ArrowRight')) onChange(!on)
      }}
      onKeyUp={(e) => {
        if (!drag.current && (activationKeys.includes(e.key) || directionKeys.includes(e.key))) release()
      }}
      onBlur={() => {
        if (!drag.current) release(true)
      }}
      onClick={(e) => {
        if (e.detail && consumed.current) return
        if (pin && !selected) pin.onSelect()
        else if (enabled) onChange(!on)
      }}
    >
      <span ref={face} aria-hidden="true" className="face" data-lit={on} data-picked={selected}>
        <LightArtwork icon={Glyph} />
      </span>
    </button>
  )
}

// The parent owns position, power and gesture state. Only the glyph changes this subtree.
const LightArtwork = memo(function LightArtwork({ icon: Glyph }: Pick<LightSwitchProps, 'icon'>) {
  return (
    <>
      <span className="rail-shadow" />
      <span className="chassis">
        <span className="rail-inner">
          <span className="rail-on" />
          <span className="reveal left">
            <Glyph className="lamp-glyph" />
          </span>
          <span className="reveal right">
            <Glyph className="lamp-glyph" />
          </span>
        </span>
      </span>
      <span className="coin">
        <span className="clear-lens" />
        <PinDisc icon={Glyph} />
      </span>
    </>
  )
})
