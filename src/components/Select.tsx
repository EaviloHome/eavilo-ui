import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react'
import { Check, ChevronDown, type LucideIcon } from 'lucide-react'
import { anchorPopup, type PopupPlacement } from './popup.js'
import { usePresence } from './motion.js'
import { Scrollbar } from './Scrollbar.js'

export type SelectOption<V extends string = string> = {
  value: V
  label: string
  lang?: string
  disabled?: boolean
}
type PickerProps<V extends string> = {
  options: readonly SelectOption<V>[]
  value: V
  label: string
  onValueChange: (value: V) => void
  placement?: PopupPlacement
  icon?: LucideIcon
  compact?: boolean
  className?: string
  name?: string
  disabled?: boolean
}
export type SelectProps<V extends string = string> =
  (ComponentPropsWithRef<'select'> & { options?: never }) | PickerProps<V>

/** Keep native forms (including optgroups, multiple, validation and refs) entirely native. */
export function Select<V extends string = string>(props: SelectProps<V>) {
  if (props.options) return <Picker {...props} />
  return <select {...props} />
}

function Picker<V extends string>({
  options,
  value,
  onValueChange,
  label,
  placement = 'below',
  icon: Glyph,
  compact = false,
  name,
  disabled,
  className = '',
}: PickerProps<V>) {
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState<V>(value)
  const search = useRef({ text: '', time: 0 })
  const enabled = options.filter((o) => !o.disabled)
  const selected = options.find((o) => o.value === value)
  const current = enabled.find((o) => o.value === cursor) ?? enabled[0]
  const blocked = disabled || !current
  const active = open && !blocked
  const visible = usePresence(active, 155)
  const optionId = (o: SelectOption<V>) => id + '-' + options.indexOf(o)
  function show(last = false) {
    if (blocked) return
    search.current.text = ''
    setCursor((selected && !selected.disabled ? selected : enabled[last ? enabled.length - 1 : 0]).value)
    setOpen(true)
  }
  function close() {
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }
  function choose(option: SelectOption<V>) {
    if (option.disabled) return
    close()
    if (option.value !== value) onValueChange(option.value)
  }
  // Inert immediately. Keep the top layer until the closing clip finishes, even in
  // browsers that drop display and overlay as soon as hidePopover() is called.
  useLayoutEffect(() => {
    if (!visible) return
    const popup = list.current!
    return () => {
      if (popup.isConnected) popup.hidePopover?.()
    }
  }, [visible])
  useLayoutEffect(() => {
    if (!active) {
      if (open) setOpen(false)
      return
    }
    const trigger = button.current!,
      menu = list.current!
    const release = anchorPopup(trigger, menu, placement, () => setOpen(false))
    menu.focus({ preventScroll: true })
    const outside = (event: Event) => {
      const el = event.target
      if (el instanceof Node && !trigger.contains(el) && !menu.contains(el)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    return () => {
      release()
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
    }
  }, [active, open, placement])
  useLayoutEffect(() => {
    const menu = list.current
    const item = menu?.querySelector<HTMLElement>('[data-pointed]')
    if (!active || !menu || !item) return
    menu.style.setProperty('--highlight-y', item.offsetTop + 'px')
    menu.style.setProperty('--highlight-h', item.offsetHeight + 'px')
    const delta = item.offsetTop - menu.scrollTop
    if (delta < 6) menu.scrollTop = item.offsetTop - 6
    else if (delta + item.offsetHeight + 6 > menu.clientHeight)
      menu.scrollTop += delta + item.offsetHeight + 6 - menu.clientHeight
  }, [active, current, options])
  return (
    <>
      {name && <input type="hidden" name={name} value={value} disabled={blocked} />}
      <button
        ref={button}
        type="button"
        className={(compact && Glyph ? 'icon' : 'btn') + ' select-trigger ' + className}
        data-placement={placement}
        disabled={blocked}
        data-tip={
          compact && Glyph && !active ? label + (selected ? ' · ' + selected.label : '') : undefined
        }
        aria-label={(compact && Glyph) || !selected ? label : label + ' · ' + selected.label}
        aria-description={compact && Glyph ? selected?.label : undefined}
        aria-haspopup="listbox"
        aria-expanded={active}
        aria-controls={id}
        onClick={() => (active ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            show(e.key === 'ArrowUp')
          }
        }}
      >
        {Glyph && <Glyph size={compact ? 18 : 16} aria-hidden />}
        {(!compact || !Glyph) && (
          <>
            <span className="ellipsis" lang={selected?.lang}>
              {selected?.label ?? label}
            </span>
            <ChevronDown size={14} aria-hidden />
          </>
        )}
      </button>
      <div
        ref={list}
        id={id}
        role="listbox"
        tabIndex={-1}
        aria-label={label}
        aria-activedescendant={active ? optionId(current) : undefined}
        className="select-popup surface"
        popover="manual"
        data-placement={placement}
        data-visible={visible ? '' : undefined}
        inert={!active}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.metaKey || e.ctrlKey) return
          e.stopPropagation()
          if (e.key === 'Tab') {
            close()
            return
          }
          e.preventDefault()
          const i = enabled.indexOf(current)
          if (e.key === 'Escape') close()
          else if (e.key === 'Enter' || e.key === ' ') choose(current)
          else if (e.key === 'Home') setCursor(enabled[0].value)
          else if (e.key === 'End') setCursor(enabled[enabled.length - 1].value)
          else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            const step = e.key === 'ArrowDown' ? 1 : -1
            setCursor(enabled[(i + step + enabled.length) % enabled.length].value)
          } else if (e.key.length === 1 && !e.altKey) {
            const now = performance.now()
            const prefix =
              (now - search.current.time > 600 ? '' : search.current.text) + e.key.toLowerCase()
            search.current = { text: prefix, time: now }
            const result = enabled.find((o) => o.label.toLowerCase().startsWith(prefix))
            if (result) setCursor(result.value)
          }
        }}
      >
        {options.map((o) => (
          <div
            key={o.value}
            id={optionId(o)}
            role="option"
            lang={o.lang}
            aria-selected={o.value === value}
            aria-disabled={o.disabled || undefined}
            data-pointed={o === current ? '' : undefined}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' && !o.disabled && o !== current) setCursor(o.value)
            }}
            onClick={() => choose(o)}
          >
            <span>{o.label}</span>
            {o.value === value && <Check size={16} aria-hidden />}
          </div>
        ))}
        {visible && <Scrollbar />}
      </div>
    </>
  )
}
