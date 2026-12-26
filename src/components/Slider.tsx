import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import type { LucideIcon } from 'lucide-react'
import { glassLens } from './sliderLens.js'

export type SliderProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'height'> & {
  variant?: 'glass' | 'filled'
  height?: number | string
  background?: CSSProperties['background']
  fillBackground?: CSSProperties['background']
  animated?: boolean
  icon?: LucideIcon
  formatValue?: (value: number) => string
}

// WebKit and Chromium disagree on horizontal arrows for RTL range inputs.
// Use native stepping so each key moves the mirrored thumb in the key's direction.
function moveRtlThumb(event: KeyboardEvent<HTMLInputElement>) {
  if (event.defaultPrevented || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
  event.preventDefault()
  const input = event.currentTarget
  const previous = input.value
  const delta = event.key === 'ArrowLeft' ? 1 : -1
  if (input.step === 'any') input.valueAsNumber += delta
  else input.stepUp(delta)
  if (input.value === previous) return
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

export function Slider({
  variant = 'glass',
  height,
  background,
  fillBackground,
  animated = false,
  icon: Glyph,
  formatValue,
  className,
  ref,
  ...props
}: SliderProps) {
  const filled = variant === 'filled'
  const [reading, setReading] = useState(() => Number(props.value ?? props.defaultValue ?? 50))
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [filled])
  useLayoutEffect(() => {
    const field = input.current!
    // A native range may never match :active during a touch drag. Observe
    // its pointer without taking capture away from the browser's thumb.
    const view = field.ownerDocument.defaultView!
    let gesture: AbortController | undefined
    let timer: number | undefined
    const reset = () => {
      gesture?.abort()
      view.clearTimeout(timer)
      delete field.dataset.pressing
      delete field.dataset.dragging
    }
    const press = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || field.matches(':disabled')) return
      reset()
      gesture = new AbortController()
      const { signal } = gesture
      const start = performance.now()
      field.dataset.pressing = ''
      if (!filled) {
        // Build one small map on first use. Dragging only moves the native
        // thumb, without capturing the page or repainting the rail in JS.
        if (!field.style.getPropertyValue('--thumb-lens'))
          field.style.setProperty('--thumb-lens', glassLens(field.ownerDocument, 28, 18))
      } else {
        const markDrag = (move: PointerEvent) => {
          if (move.pointerId !== event.pointerId || Math.abs(move.clientX - event.clientX) <= 2) return
          field.dataset.dragging = ''
          view.removeEventListener('pointermove', markDrag, true)
        }
        view.addEventListener('pointermove', markDrag, { capture: true, signal })
      }
      const finish = (end: PointerEvent) => {
        if (end.pointerId !== event.pointerId) return
        gesture?.abort()
        // Keep quick taps visible for at least one expansion. A long drag
        // releases immediately, as does cancellation during a vertical scroll.
        const remaining = 155 - (performance.now() - start)
        if (!filled && end.type === 'pointerup' && remaining > 0)
          timer = view.setTimeout(reset, remaining)
        else reset()
      }
      view.addEventListener('pointerup', finish, { capture: true, signal })
      view.addEventListener('pointercancel', finish, { capture: true, signal })
      view.addEventListener('blur', reset, { signal })
    }
    field.addEventListener('pointerdown', press)
    return () => {
      reset()
      field.removeEventListener('pointerdown', press)
    }
  }, [props.disabled, filled])
  useLayoutEffect(() => {
    const field = input.current!
    // Follow the browser's clamped, step-aligned value. Leave all pointer,
    // keyboard, form and screen reader behaviour on the native input.
    const update = () => {
      const min = Number(field.min) || 0
      const max = field.max === '' ? 100 : Number(field.max)
      const fraction = max > min ? (field.valueAsNumber - min) / (max - min) : 0
      const surface = filled ? field.parentElement! : field
      surface.style.setProperty('--slider-fraction', String(fraction))
      if (filled) setReading(field.valueAsNumber)
    }
    update()
    if (props.value != null) return
    const form = field.form
    const reset = () => queueMicrotask(update)
    field.addEventListener('input', update)
    form?.addEventListener('reset', reset)
    return () => {
      field.removeEventListener('input', update)
      form?.removeEventListener('reset', reset)
    }
  }, [filled, props.min, props.max, props.step, props.value, props.defaultValue, props.form])
  const text = filled ? (formatValue ? formatValue(reading) : reading + '%') : undefined
  const surfaceStyle = {
    '--slider-height': typeof height === 'number' ? height + 'px' : height,
    '--slider-background': background,
    '--slider-fill-background': fillBackground,
  } as CSSProperties
  const control = (
    <input
      aria-valuetext={text}
      {...props}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        if (event.currentTarget.dir === 'rtl') moveRtlThumb(event)
      }}
      style={filled ? props.style : { ...surfaceStyle, ...props.style }}
      data-animated={(!filled && animated && !!background) || undefined}
      ref={input}
      type="range"
      className={['slider', className].filter(Boolean).join(' ')}
    />
  )
  if (!filled) return control
  return (
    <span
      className="filled-slider mist"
      dir={props.dir}
      style={surfaceStyle}
      data-animated={animated || undefined}
    >
      {control}
      <span className="level-reading" aria-hidden="true">
        {Glyph && <Glyph size={18} />}
        <output className="numeric">{text}</output>
      </span>
      <span className="level-fill" aria-hidden="true">
        <span className="level-reading numeric" data-reading={text}>
          {Glyph && <Glyph size={18} />}
        </span>
      </span>
    </span>
  )
}
