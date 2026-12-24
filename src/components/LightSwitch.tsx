import { memo, useLayoutEffect, useRef, type CSSProperties, type Ref } from 'react'
import type { LucideIcon } from 'lucide-react'
import { useSwitchDrag } from './useSwitchDrag.js'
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
  const { drag, consumed, finish, events } = useSwitchDrag({
    checked: on,
    enabled,
    onChange,
    hold,
    release: (_, cancel) => release(cancel),
    measure: () => {
      const surface = face.current!
      const track = surface.getBoundingClientRect()
      // The 26px travel scales with the 32px face, independently of the lens.
      return {
        track,
        thumb: surface.querySelector('.coin')!.getBoundingClientRect(),
        travel: track.width * (26 / 32),
      }
    },
  })
  useLayoutEffect(
    () => () => {
      finish(true)
      release(true)
    },
    [pin?.deviceId, variant, selected, disabled],
  )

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
      {...events}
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
