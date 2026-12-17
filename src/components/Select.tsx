import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react'
import { Check, ChevronDown, type LucideIcon } from 'lucide-react'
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
  placement?: 'below' | 'replace'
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

function position(button: HTMLElement, popup: HTMLElement, replace: boolean) {
  const rect = button.getBoundingClientRect()
  const gap = 8
  const edge = 8
  const viewport = window.visualViewport
  const left = (viewport?.offsetLeft ?? 0) + edge
  const top = (viewport?.offsetTop ?? 0) + edge
  const right = left + (viewport?.width ?? innerWidth) - edge * 2
  const bottom = top + (viewport?.height ?? innerHeight) - edge * 2
  const maxWidth = Math.max(0, right - left)
  const style = popup.style
  style.minWidth = Math.min(maxWidth, Math.max(184, rect.width)) + 'px'
  style.maxWidth = maxWidth + 'px'
  const above = (replace ? rect.bottom : rect.top - gap) - top
  const below = bottom - (replace ? rect.top : rect.bottom + gap)
  const up = below < Math.min(336, popup.scrollHeight + 2) && above > below
  style.maxHeight = Math.min(336, Math.max(0, up ? above : below)) + 'px'
  const w = popup.offsetWidth,
    h = popup.offsetHeight
  const x = Math.max(
    left,
    Math.min(right - w, rect.left + rect.width / 2 > (left + right) / 2 ? rect.right - w : rect.left),
  )
  const y = Math.max(top, Math.min(bottom - h, up ? top + above - h : bottom - below))
  style.left = x + 'px'
  style.top = y + 'px'
  style.transformOrigin = rect.left + rect.width / 2 - x + 'px ' + (up ? 'bottom' : 'top')
  style.setProperty('--offset', up ? '8px' : '-8px')
  if (replace) {
    const cut = [rect.top - y, x + w - rect.right, y + h - rect.bottom, rect.left - x]
      .map((n) => Math.max(0, n) + 'px')
      .join(' ')
    style.setProperty('--button-shape', 'inset(' + cut + ' round ' + rect.height / 2 + 'px)')
  }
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
  const replace = placement === 'replace'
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
    // Stay in the original DOM tree (also inside Pop and dialog). The top layer escapes clipping.
    // On a fresh open, measure without transitioning from the fallback clip. A rapid
    // reopen can instead reverse the existing exit transition from its current frame.
    const fresh = !menu.getClientRects().length
    if (fresh) menu.dataset.measuring = ''
    menu.showPopover?.()
    const place = () => {
      if (!trigger.offsetWidth) {
        setOpen(false)
        return
      }
      position(trigger, menu, replace)
    }
    place()
    if (fresh) {
      void menu.offsetWidth
      delete menu.dataset.measuring
    }
    menu.dataset.placed = ''
    menu.focus({ preventScroll: true })
    const outside = (event: Event) => {
      const el = event.target
      if (el instanceof Node && !trigger.contains(el) && !menu.contains(el)) setOpen(false)
    }
    const scroll = (event: Event) => {
      if (event.target !== menu) place()
    }
    // The trigger may be inside a dialog or menu that's still scaling in. The top
    // layer doesn't inherit that transform. Follow the finite entrance animations
    // and batch resize writes outside ResizeObserver's own measurement pass.
    const entering: Animation[] = []
    for (let node: HTMLElement | null = trigger; node; node = node.parentElement) {
      for (const animation of node.getAnimations()) {
        if (animation.effect?.getComputedTiming().endTime !== Infinity) entering.push(animation)
      }
    }
    let frame = 0
    function schedule() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        place()
        if (entering.some((animation) => animation.playState === 'running')) schedule()
      })
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(trigger)
    observer.observe(menu)
    const settled = (event: TransitionEvent) => {
      if (event.target instanceof Element && event.target.contains(trigger)) schedule()
    }
    document.addEventListener('transitionend', settled, true)
    window.addEventListener('resize', place)
    window.visualViewport?.addEventListener('resize', place)
    window.visualViewport?.addEventListener('scroll', place)
    document.addEventListener('scroll', scroll, true)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('transitionend', settled, true)
      window.removeEventListener('resize', place)
      window.visualViewport?.removeEventListener('resize', place)
      window.visualViewport?.removeEventListener('scroll', place)
      document.removeEventListener('scroll', scroll, true)
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
      delete menu.dataset.placed
    }
  }, [active, open, replace])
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
