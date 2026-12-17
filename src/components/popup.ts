export type PopupPlacement = 'below' | 'replace'
type PopupSide = 'start' | 'end'

function position(button: HTMLElement, popup: HTMLElement, placement: PopupPlacement, side?: PopupSide) {
  const replace = placement === 'replace'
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
  style.setProperty('--trigger-width', rect.width + 'px')
  style.setProperty('--available-width', maxWidth + 'px')
  const above = (replace ? rect.bottom : rect.top - gap) - top
  const below = bottom - (replace ? rect.top : rect.bottom + gap)
  const up = below < Math.min(336, popup.scrollHeight + 2) && above > below
  style.setProperty('--popup-height', Math.min(336, Math.max(0, up ? above : below)) + 'px')
  const w = popup.offsetWidth,
    h = popup.offsetHeight
  // Pop has an explicit logical edge. Select aligns to the nearer viewport edge.
  const alignRight = side
    ? (side === 'end') !== (getComputedStyle(button).direction === 'rtl')
    : rect.left + rect.width / 2 > (left + right) / 2
  const x = Math.max(left, Math.min(right - w, alignRight ? rect.right - w : rect.left))
  const y = Math.max(top, Math.min(bottom - h, up ? top + above - h : bottom - below))
  // Only top-layer menus use these values. Pop can switch back to its in-flow
  // anchor without replacing the menu's children or losing their state.
  style.setProperty('--popup-left', x + 'px')
  style.setProperty('--popup-top', y + 'px')
  style.setProperty('--popup-origin', rect.left + rect.width / 2 - x + 'px ' + (up ? 'bottom' : 'top'))
  style.setProperty('--offset', up ? '8px' : '-8px')
  if (replace) {
    const cut = [rect.top - y, x + w - rect.right, y + h - rect.bottom, rect.left - x]
      .map((n) => Math.max(0, n) + 'px')
      .join(' ')
    style.setProperty('--button-shape', 'inset(' + cut + ' round ' + rect.height / 2 + 'px)')
  }
}

export function anchorPopup(
  trigger: HTMLElement,
  menu: HTMLElement,
  placement: PopupPlacement,
  onHidden: () => void,
  side?: PopupSide,
) {
  // Stay in the original DOM tree (also inside Pop and dialog). The top layer escapes clipping.
  // On a fresh open, measure without transitioning from the fallback clip. A rapid
  // reopen can instead reverse the existing exit transition from its current frame.
  const fresh = !menu.getClientRects().length
  if (fresh) menu.dataset.measuring = ''
  menu.showPopover?.()
  const place = () => {
    if (!trigger.offsetWidth) {
      onHidden()
      return
    }
    position(trigger, menu, placement, side)
  }
  place()
  if (fresh) {
    void menu.offsetWidth
    delete menu.dataset.measuring
  }
  menu.dataset.placed = ''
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
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    document.removeEventListener('transitionend', settled, true)
    window.removeEventListener('resize', place)
    window.visualViewport?.removeEventListener('resize', place)
    window.visualViewport?.removeEventListener('scroll', place)
    document.removeEventListener('scroll', scroll, true)
    delete menu.dataset.placed
  }
}
