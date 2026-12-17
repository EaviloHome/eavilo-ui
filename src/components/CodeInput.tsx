import { useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type CSSProperties } from 'react'

export type CodeInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'maxLength' | 'minLength' | 'children'
> & {
  value: string
  onValueChange: (value: string) => void
  length?: number
  groupSize?: number
  mode?: 'alphanumeric' | 'numeric'
  onInvalidInput?: (reason: 'length' | 'format') => void
}

const compact = (text: string) => text.replace(/[\s-]/g, '')

/** One native text field owns focus, form submission, keyboard shortcuts and selection. */
export function CodeInput({
  value,
  onValueChange,
  onInvalidInput,
  length = 6,
  groupSize = 3,
  mode = 'alphanumeric',
  className,
  style,
  onFocus,
  onClick,
  onSelect,
  onPaste,
  ...props
}: CodeInputProps) {
  const count = Number.isSafeInteger(length) && length > 0 ? length : 6
  const numeric = mode === 'numeric'
  const [[start, end], select] = useState([0, 0])
  const pending = useRef<HTMLInputElement | null>(null)
  const cells = useRef<HTMLSpanElement>(null)
  function read(field: HTMLInputElement) {
    select([field.selectionStart ?? 0, field.selectionEnd ?? 0])
  }
  // React may move the caret to the end when it writes back an uppercased value.
  useLayoutEffect(() => {
    if (pending.current) {
      pending.current.setSelectionRange(start, end)
      pending.current = null
    }
  })

  function edit(field: HTMLInputElement, text: string, caret: number) {
    const next = compact(text)
    pending.current = field
    if (next.length > count || !(numeric ? /^\d*$/ : /^[A-Za-z0-9]*$/).test(next)) {
      select([start, end])
      onInvalidInput?.(next.length > count ? 'length' : 'format')
      return
    }
    select([caret, caret])
    onValueChange(next.toUpperCase())
  }

  return (
    <span
      className={['code-input', className].filter(Boolean).join(' ')}
      style={{ '--code-length': count, ...style } as CSSProperties}
      dir="ltr"
    >
      <input
        type="text"
        inputMode={numeric ? 'numeric' : 'text'}
        pattern={(numeric ? '[0-9]' : '[A-Z0-9]') + '{' + count + '}'}
        autoCapitalize={numeric ? 'off' : 'characters'}
        autoCorrect="off"
        spellCheck={false}
        autoComplete="one-time-code"
        {...props}
        value={value}
        onFocus={(e) => {
          onFocus?.(e)
          read(e.currentTarget)
        }}
        onClick={(e) => {
          onClick?.(e)
          const field = e.currentTarget
          if (e.defaultPrevented || e.detail !== 1 || field.selectionStart !== field.selectionEnd) return
          // Mobile WebKit snaps taps to the ends of a word. Match taps to the visible cells.
          let caret = 0
          for (const cell of cells.current!.children) {
            const { left, width } = cell.getBoundingClientRect()
            if (e.clientX < left + width / 2) break
            caret++
          }
          field.setSelectionRange(caret, caret)
          read(field)
        }}
        onSelect={(e) => {
          onSelect?.(e)
          read(e.currentTarget)
        }}
        onPaste={(e) => {
          onPaste?.(e)
          if (e.defaultPrevented || props.readOnly || props.disabled) return
          e.preventDefault()
          const field = e.currentTarget
          const text = compact(e.clipboardData.getData('text/plain'))
          if (!text) return
          // A full code replaces the field. Reject oversized pastes before any truncation.
          if (text.length >= count) return edit(field, text, text.length)
          const a = field.selectionStart ?? 0
          const b = field.selectionEnd ?? a
          edit(field, value.slice(0, a) + text + value.slice(b), a + text.length)
        }}
        onChange={(e) => {
          const field = e.currentTarget
          edit(field, field.value, compact(field.value.slice(0, field.selectionStart ?? 0)).length)
        }}
      />
      <span aria-hidden="true" ref={cells}>
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            data-group={groupSize > 0 && i > 0 && i % groupSize === 0 ? '' : undefined}
            data-selected={i >= start && i < end ? '' : undefined}
            data-caret={
              start === end && i === Math.min(start, count - 1)
                ? start === count
                  ? 'after'
                  : value[i]
                    ? 'before'
                    : 'empty'
                : undefined
            }
          >
            {value[i]}
          </span>
        ))}
      </span>
    </span>
  )
}
