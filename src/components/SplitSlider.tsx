import type { ComponentPropsWithRef, CSSProperties, KeyboardEvent } from 'react'
import { useLocale } from '../locale.js'
import { Slider, type SliderProps } from './Slider.js'

export type SplitSliderSideProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'min' | 'max' | 'dir' | 'height' | 'value' | 'defaultValue' | 'children'
> & {
  value: number
  onChange: NonNullable<SliderProps['onChange']>
}

export type SplitSliderProps = Omit<ComponentPropsWithRef<'span'>, 'children'> & {
  left: SplitSliderSideProps
  right: SplitSliderSideProps
  disabled?: boolean
  height?: SliderProps['height']
}

function side(field: SplitSliderSideProps, label: string, dir: 'ltr' | 'rtl') {
  const value = Number.isFinite(field.value) ? Math.min(100, Math.max(0, field.value)) : 0
  // An off-step stop or an uneven increment must never move the thumb away
  // from its reading or make the fully closed endpoint unreachable.
  const increment = Number(field.step ?? 1)
  const step =
    increment > 0 && Number.isInteger(100 / increment) && Number.isInteger(value / increment)
      ? increment
      : field.step === 'any' || !Number.isInteger(value)
        ? 'any'
        : 1
  return { field, label, dir, value, step }
}

// WebKit and Chromium disagree on horizontal arrows for RTL range inputs.
// Use native stepping so each key moves the right thumb in the key's direction.
function moveRightThumb(event: KeyboardEvent<HTMLInputElement>) {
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

export function SplitSlider({ left, right, disabled, height, className, ...props }: SplitSliderProps) {
  const { t } = useLocale()
  const sides = [side(left, t('左', 'Left'), 'ltr'), side(right, t('右', 'Right'), 'rtl')]
  const rail = {
    '--split-left': sides[0].value / 100,
    '--split-right': sides[1].value / 100,
    '--slider-height': typeof height === 'number' ? height + 'px' : height,
  } as CSSProperties

  return (
    <span {...props} role="group" className={['split-slider', className].filter(Boolean).join(' ')}>
      <span className="split-readings" aria-hidden="true">
        {sides.map(({ label, dir, value }) => (
          <span key={dir}>
            {label} <output className="numeric">{value}%</output>
          </span>
        ))}
      </span>
      <span className="split-rail" style={rail}>
        {sides.map(({ field, label, dir, value, step }) => (
          <Slider
            key={dir}
            aria-label={label}
            aria-valuetext={value + '%'}
            {...field}
            value={value}
            step={step}
            dir={dir}
            min={0}
            max={100}
            disabled={disabled || field.disabled}
            onKeyDown={(event) => {
              field.onKeyDown?.(event)
              if (dir === 'rtl') moveRightThumb(event)
            }}
          />
        ))}
      </span>
    </span>
  )
}
