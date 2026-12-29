import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { Icon } from './Actions.js'
import { Scrollbar } from './Scrollbar.js'
import { useLocale } from '../locale.js'
import { trackReflections, usePresence } from './motion.js'
import { anchorPopup, type PopupPlacement } from './popup.js'
// A pointer click in WebKit does not necessarily give the button focus.
// Retain the initiating control just for this interaction, including a menu
// trigger if the menu itself was removed when it opened the dialog.
let invocation: { button: WeakRef<HTMLElement>; fallback?: WeakRef<HTMLElement>; time: number } | null =
  null
function captureControl(event: Event) {
  const button =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>('button,[role="button"],a[href]')
      : null
  const fallback = button?.closest('.popover')?.querySelector<HTMLElement>('button')
  invocation = button
    ? {
        button: new WeakRef(button),
        fallback: fallback ? new WeakRef(fallback) : undefined,
        time: performance.now(),
      }
    : null
}
function returnControl() {
  const last = invocation
  invocation = null
  if (last && performance.now() - last.time < 350) {
    const button = last.button.deref()
    if (button?.isConnected && !button.closest('[inert]')) return button
    const fallback = last.fallback?.deref()
    if (fallback?.isConnected) return fallback
  }
  return document.activeElement
}
function restoreControl(el: Element | null) {
  if (el instanceof HTMLElement && el !== document.body && el.isConnected && !el.closest('[inert]'))
    el.focus({ preventScroll: true })
}
/** Delegated tooltip controller keeps the label mounted when moving along a toolbar. */
export function Tips({ reflections = true }: { reflections?: boolean }) {
  useEffect(() => {
    if (reflections) return trackReflections()
  }, [reflections])
  const [tip, show] = useState<{ el: HTMLElement; x: number; y: number; below: boolean } | null>(null)
  const key = useId()
  useEffect(() => {
    // Keep a live query so changing input devices does not require a remount.
    const hover = matchMedia('(hover:hover)')
    let timer = 0,
      previous: HTMLElement | null = null,
      last = 0,
      group: Element | null = null,
      visible = false,
      pressed: Element | null = null
    const hit = (e: Event) =>
      e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tip]') : null
    const box = (el: HTMLElement) => el.closest('[data-tools]') || el.parentElement
    // Remove only the ID created by this controller. A field may already have help text.
    function detachDescription() {
      const ids = previous?.getAttribute('aria-describedby')?.split(/\s+/)
      if (!ids?.includes(key)) return
      const others = ids.filter((id) => id && id !== key).join(' ')
      if (others) previous?.setAttribute('aria-describedby', others)
      else previous?.removeAttribute('aria-describedby')
    }
    function hide() {
      clearTimeout(timer)
      detachDescription()
      if (visible) {
        last = Date.now()
        show(null)
      }
      visible = false
      previous = null
    }
    function start(e: Event) {
      const el = hit(e)
      if (!el || el === previous || el === pressed || !el.dataset.tip) return
      if (e instanceof PointerEvent && (e.pointerType === 'touch' || !hover.matches)) return
      const keyboard = e.type === 'focusin' && el.matches(':focus-visible')
      if (e.type === 'focusin' && !keyboard) return
      hide()
      const nextGroup = box(el)
      const immediate = keyboard || (group === nextGroup && Date.now() - last < 400)
      previous = el
      group = nextGroup
      timer = window.setTimeout(
        () => {
          // Keyboard selection can remove a compact pin's hint while it stays mounted.
          const label = el.dataset.tip
          if (!el.isConnected || label === undefined) return hide()
          const r = el.getBoundingClientRect(),
            below = r.top < 48
          const h = Math.min(
            130,
            innerWidth / 2 - 12,
            (label.length * 13 + (el.dataset.keyhint ? 64 : 24)) / 2,
          )
          show({
            el,
            x: Math.max(h + 8, Math.min(innerWidth - h - 8, r.left + r.width / 2)),
            y: below ? r.bottom + 8 : r.top - 8,
            below,
          })
          visible = true
          el.setAttribute(
            'aria-describedby',
            [el.getAttribute('aria-describedby'), key].filter(Boolean).join(' '),
          )
        },
        immediate ? 0 : 500,
      )
    }
    function leave(e: Event) {
      const rel = (e as PointerEvent).relatedTarget
      const el = hit(e)
      if (el && rel instanceof Element && rel.closest('[data-tip]') === el) return
      if (el === pressed) pressed = null
      if (
        rel instanceof Element &&
        visible &&
        group?.contains(rel) &&
        e.type === 'pointerout' &&
        previous?.closest('[data-tools]')
      )
        return
      hide()
    }
    function down(e: Event) {
      pressed = hit(e)
      hide()
    }
    function keyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') hide()
    }
    const events: [string, (e: Event) => void][] = [
      ['click', captureControl],
      ['pointerover', start],
      ['pointerout', leave],
      ['pointerdown', down],
      ['focusin', start],
      ['focusout', leave],
      ['scroll', hide],
    ]
    for (const [name, fn] of events) document.addEventListener(name, fn, true)
    document.addEventListener('keydown', keyDown)
    window.addEventListener('blur', hide)
    return () => {
      for (const [name, fn] of events) document.removeEventListener(name, fn, true)
      document.removeEventListener('keydown', keyDown)
      window.removeEventListener('blur', hide)
      clearTimeout(timer)
      detachDescription()
    }
  }, [key])
  // A modal makes the body inert. Keep its hint inside, above the dialog's clipping and blur.
  const modal = tip?.el.closest('dialog:modal')
  return tip && tip.el.isConnected
    ? createPortal(
        <div
          id={key}
          role="tooltip"
          popover={modal ? 'manual' : undefined}
          ref={modal ? (el) => el?.showPopover?.() : undefined}
          className={'tip' + (tip.below ? ' below' : '')}
          style={{ left: tip.x, top: tip.y }}
        >
          {tip.el.dataset.tip}
          {tip.el.dataset.keyhint && <kbd>{tip.el.dataset.keyhint}</kbd>}
        </div>,
        modal ?? document.body,
      )
    : null
}
export function Dialog({
  title,
  onClose,
  children,
  className = '',
  subtitle,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  className?: string
  subtitle?: string
}) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId()
  const { t } = useLocale()
  useLayoutEffect(() => {
    const d = ref.current!
    const old = returnControl()
    d.showModal()
    ;(d.querySelector('[data-autofocus]') as HTMLElement)?.focus()
    return () => {
      d.close()
      restoreControl(old)
      // Several dialogs can unmount together, parent first. The child is
      // still modal at that point. Retry after teardown only if focus was
      // lost, without taking it from the next dialog or screen.
      if (old && document.activeElement !== old)
        queueMicrotask(() => {
          if (document.activeElement === document.body) restoreControl(old)
        })
    }
  }, [])
  return createPortal(
    <dialog
      aria-labelledby={id}
      ref={ref}
      className={'dialog ' + className}
      onCancel={(e) => {
        // React propagates a portal's cancel event through its component
        // ancestors. Escape belongs to the topmost native dialog alone.
        e.stopPropagation()
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        if (
          e.target === e.currentTarget &&
          (e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom)
        ) {
          // Prevent the backdrop's default focus change after teardown.
          e.preventDefault()
          onClose()
        }
      }}
    >
      <div className="dialog-head">
        <h2 id={id}>{title}</h2>
        <Icon icon={X} label={t('关闭', 'Close')} onClick={onClose} />
      </div>
      {subtitle && <p className="muted">{subtitle}</p>}
      {children}
      <Scrollbar />
    </dialog>,
    document.body,
  )
}

const popControls =
  'button:enabled, a[href], input:enabled, select:enabled, textarea:enabled, [tabindex="0"]'

export function Pop({
  button,
  children,
  side = 'end',
  placement = 'below',
  className = '',
}: {
  button: (open: boolean) => ReactNode
  children: ReactNode | ((close: () => void) => ReactNode)
  side?: 'start' | 'end'
  placement?: PopupPlacement
  className?: string
}) {
  const [open, set] = useState(false)
  const mounted = usePresence(open, 155)
  const ref = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const replace = placement === 'replace'
  function close() {
    set(false)
    restoreControl(trigger.current?.querySelector(popControls) ?? null)
  }
  useLayoutEffect(() => {
    if (!open || !replace) return
    // The trigger wrapper may stretch across a toolbar. Measure the control itself.
    const slot = trigger.current!
    const control = slot.querySelector<HTMLElement>(popControls) ?? slot
    const popup = menu.current!
    const release = anchorPopup(control, popup, 'replace', () => set(false), side)
    if (!popup.contains(document.activeElement)) {
      const first = Array.from(popup.querySelectorAll<HTMLElement>(popControls)).find(
        (node) => node.offsetWidth && !node.closest('[inert]'),
      )
      ;(first ?? popup).focus({ preventScroll: true })
    }
    return release
  }, [open, replace, side])
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      // Tabbing back to the covered trigger must reveal it again.
      const inside = replace ? menu.current : ref.current
      if (e.target instanceof Node && !inside?.contains(e.target)) set(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest('.select-popup')) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        close()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', key, true)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', key, true)
    }
  }, [open, replace])
  return (
    <div ref={ref} className={'popover ' + className} data-placement={placement}>
      <div
        ref={trigger}
        data-replaced={replace && open ? '' : undefined}
        onMouseDown={(event) => {
          // WebKit may focus an ancestor before click, closing and then reopening the menu.
          if (open && event.button === 0) event.preventDefault()
        }}
        onClick={() => set(!open)}
      >
        {button(open)}
      </div>
      {mounted && (
        <div
          ref={menu}
          inert={!open}
          popover={replace ? 'manual' : undefined}
          tabIndex={replace ? -1 : undefined}
          data-placement={placement}
          className={'pop-menu surface ' + side}
        >
          {typeof children === 'function' ? children(replace ? close : () => set(false)) : children}
          <Scrollbar />
        </div>
      )}
    </div>
  )
}

export function FocusPanel({
  children,
  close,
  className,
  label,
}: {
  children: ReactNode
  close: () => void
  className: string
  label: string
}) {
  const ref = useRef<HTMLElement>(null),
    closeRef = useRef(close)
  closeRef.current = close
  useLayoutEffect(() => {
    const old = returnControl()
    const panel = ref.current!
    panel.focus({ preventScroll: true })
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]') && !e.defaultPrevented) {
        e.stopPropagation()
        closeRef.current()
      }
    }
    panel.addEventListener('keydown', escape)
    return () => {
      panel.removeEventListener('keydown', escape)
      restoreControl(old)
    }
  }, [])
  return (
    <aside tabIndex={-1} ref={ref} aria-label={label} className={className}>
      {children}
    </aside>
  )
}
