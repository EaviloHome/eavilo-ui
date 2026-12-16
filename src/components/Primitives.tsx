import type { ComponentPropsWithRef } from 'react'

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
export function Segments({ className, ...props }: Native<'div'>) {
  return <div role="group" className={join('segments', className)} {...props} />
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
export function Select(props: Native<'select'>) {
  return <select {...props} />
}
export function Checkbox(props: Omit<Native<'input'>, 'type'>) {
  return <input {...props} type="checkbox" />
}
export function Slider(props: Omit<Native<'input'>, 'type'>) {
  return <input {...props} type="range" />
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
