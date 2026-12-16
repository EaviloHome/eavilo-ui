import { useImperativeHandle, useLayoutEffect, useRef, type ComponentPropsWithRef } from 'react'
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
export function Segments({ className, ref, onKeyDown, ...props }: Native<'div'>) {
  const group = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => group.current!, [])
  useIndicator(group, ':scope > [aria-pressed="true"]')
  return (
    <div
      ref={group}
      role="group"
      className={join('segments', className)}
      {...props}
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
    />
  )
}
export function Segment({
  active,
  ...props
}: Omit<Native<'button'>, 'aria-pressed'> & { active: boolean }) {
  return <button type="button" aria-pressed={active} {...props} />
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
export function Slider({ className, ref, ...props }: Omit<Native<'input'>, 'type'>) {
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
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
    }
    const press = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || field.matches(':disabled')) return
      reset()
      gesture = new AbortController()
      const { signal } = gesture
      const start = performance.now()
      field.dataset.pressing = ''
      const finish = (end: PointerEvent) => {
        if (end.pointerId !== event.pointerId) return
        gesture?.abort()
        // Keep quick taps visible for at least one expansion. A long drag
        // releases immediately, as does cancellation during a vertical scroll.
        const remaining = 155 - (performance.now() - start)
        if (end.type === 'pointerup' && remaining > 0) timer = view.setTimeout(reset, remaining)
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
  }, [props.disabled])
  useLayoutEffect(() => {
    const field = input.current!
    // Follow the browser's clamped, step-aligned value. Leave all pointer,
    // keyboard, form and screen reader behaviour on the native input.
    const update = () => {
      const min = Number(field.min) || 0
      const max = field.max === '' ? 100 : Number(field.max)
      const fraction = max > min ? (field.valueAsNumber - min) / (max - min) : 0
      field.style.setProperty('--slider-fraction', String(fraction))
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
  }, [props.min, props.max, props.step, props.value, props.defaultValue, props.form])
  return <input {...props} ref={input} type="range" className={join('slider', className)} />
}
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
