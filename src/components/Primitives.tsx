import { useId, useImperativeHandle, useRef, type ComponentPropsWithRef, type ReactNode } from 'react'
import { segmentSmoothing } from './sliderLens.js'
import { useSegmentGesture } from './useSegmentGesture.js'
import { useIndicator } from './motion.js'

type Native<Tag extends keyof React.JSX.IntrinsicElements> = ComponentPropsWithRef<Tag>
export type ButtonStyle = {
  variant?: 'default' | 'primary' | 'plain' | 'light'
  size?: 'default' | 'small'
  full?: boolean
  danger?: boolean
  className?: string
}
function join(...values: (string | undefined | false)[]) {
  return values.filter(Boolean).join(' ')
}
const buttonStyle = ({ variant, size, full, danger, className }: ButtonStyle) =>
  join(
    'btn',
    variant !== 'default' && variant,
    size === 'small' && 'small',
    danger && 'danger',
    full && 'full',
    className,
  )
export type ButtonProps = Native<'button'> & ButtonStyle
export function Button({ variant, size, full, danger, className, ...rest }: ButtonProps) {
  return <button className={buttonStyle({ variant, size, full, danger, className })} {...rest} />
}
export type LinkButtonProps = Native<'a'> & ButtonStyle
export function LinkButton({ variant, size, full, danger, className, ...rest }: LinkButtonProps) {
  return <a className={buttonStyle({ variant, size, full, danger, className })} {...rest} />
}
type SelectableItemProps = Omit<Native<'button'>, 'aria-pressed'> & { active?: boolean }
export function Choice({ className, active, ...props }: SelectableItemProps) {
  return <button type="button" className={join('choice', className)} aria-pressed={active} {...props} />
}
export function TreeItem({ className, active, ...props }: SelectableItemProps) {
  return (
    <button type="button" className={join('tree-item', className)} aria-pressed={active} {...props} />
  )
}
export function MenuItem({ className, ...props }: Native<'button'>) {
  return <button type="button" className={join('menu-item', className)} {...props} />
}
export type SegmentOption<V extends string = string> = Omit<
  Native<'button'>,
  'value' | 'onClick' | 'type' | 'aria-pressed' | 'children'
> & { value: V; label: ReactNode }
export type SegmentsProps<V extends string = string> = Omit<Native<'div'>, 'children'> & {
  options: readonly SegmentOption<V>[]
  value: V
  onValueChange: (value: V) => void
}
export function Segments<V extends string = string>({
  className,
  ref,
  onKeyDown,
  onPointerDown,
  onClickCapture,
  options,
  value,
  onValueChange,
  ...props
}: SegmentsProps<V>) {
  const group = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => group.current!, [])
  const gesture = useSegmentGesture()
  const railFilter = useId()
  const railOpacity = Math.min(1, segmentSmoothing.blur)
  useIndicator(group, ':scope > [aria-pressed="true"]')
  return (
    <div
      ref={group}
      role="group"
      className={join('segments', className)}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        gesture.press(event)
      }}
      onClickCapture={(event) => {
        if (event.detail && gesture.consumed.current) {
          event.preventDefault()
          event.stopPropagation()
        } else onClickCapture?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
        const k = event.key
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(k)) return
        const items = Array.from(
          event.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > button:enabled'),
        ).filter((btn) => btn.offsetWidth)
        const i = items.indexOf(event.target as HTMLButtonElement)
        if (i < 0) return
        event.preventDefault()
        event.stopPropagation()
        const next =
          items[
            k === 'End'
              ? items.length - 1
              : k === 'Home'
                ? 0
                : (i + (k === 'ArrowLeft' ? -1 : 1) + items.length) % items.length
          ]
        next.focus({ preventScroll: true })
        next.click()
      }}
    >
      {options.map(({ value: key, label, ...button }) => (
        <button
          {...button}
          type="button"
          key={key}
          aria-pressed={key === value}
          onClick={() => onValueChange(key)}
        >
          {label}
        </button>
      ))}
      <svg className="ev-segment-rail" aria-hidden="true" focusable="false">
        <filter id={railFilter} colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={segmentSmoothing.blur} result="blurred" />
          {/* Blend subpixel blurs with the original 1px stroke to avoid jumps on low-DPI screens. */}
          <feFlood ref={gesture.softLeft} floodOpacity={railOpacity} result="left" />
          <feFlood ref={gesture.softRight} floodOpacity={railOpacity} result="right" />
          <feComposite in="left" in2="right" operator="over" />
          <feGaussianBlur x="0" width="100%" stdDeviation="2 0" result="region" />
          <feComposite in="blurred" in2="region" operator="in" result="soft" />
          <feComposite in="SourceGraphic" in2="region" operator="out" />
          <feComposite in2="soft" operator="arithmetic" k2="1" k3="1" />
        </filter>
        <path ref={gesture.rail} filter={`url(#${railFilter})`} />
      </svg>
    </div>
  )
}
export function Inline({ className, between, ...props }: Native<'div'> & { between?: boolean }) {
  return <div className={join('row', between && 'between', className)} {...props} />
}
export function Surface({ className, ...props }: Native<'div'>) {
  return <div className={join('surface', className)} {...props} />
}
export function Stack(
  props: ({ as?: 'div' } & Native<'div'>) | ({ as: 'fieldset' } & Native<'fieldset'>),
) {
  if (props.as === 'fieldset') {
    const { className, as: Tag, ...rest } = props
    return <Tag className={join('stack', className)} {...rest} />
  }
  const { className, as: Tag = 'div', ...rest } = props
  return <Tag className={join('stack', className)} {...rest} />
}
export function DialogActions({ className, ...props }: Native<'div'>) {
  return <div className={join('dialog-actions', className)} {...props} />
}
export function Input(props: Native<'input'>) {
  return <input {...props} />
}
export function Textarea(props: Native<'textarea'>) {
  return <textarea {...props} />
}
export { Select, type SelectOption, type SelectProps } from './Select.js'
export function Checkbox(props: Omit<Native<'input'>, 'type'>) {
  return <input {...props} type="checkbox" />
}
export { Slider, type SliderProps } from './Slider.js'
export function ColorInput(props: Omit<Native<'input'>, 'type'>) {
  return <input {...props} type="color" />
}
export function Hint({ className, ...props }: Native<'p'>) {
  return <p className={join('hint', className)} {...props} />
}
export function Spinner({
  className,
  as: Tag = 'span',
  ...props
}: Native<'span'> & { as?: 'span' | 'i' }) {
  return <Tag className={join('spinner', className)} {...props} />
}
export function Toast({ className, error, ...props }: Native<'div'> & { error?: boolean }) {
  return (
    <div
      className={join('toast', 'surface', error && 'error', className)}
      role={error ? 'alert' : 'status'}
      {...props}
    />
  )
}
