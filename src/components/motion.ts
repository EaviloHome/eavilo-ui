import { useLayoutEffect, useState, type RefObject } from 'react'

/** Write to the hovered layers only. No React renders as the pointer crosses a canvas. */
export function trackReflections() {
  const fine = matchMedia('(any-hover:hover) and (any-pointer:fine)')
  const reduce = matchMedia('(prefers-reduced-motion:reduce)')
  const selector =
    '.btn:not(.plain,:disabled), .icon:enabled, .surface, .glass, .mist, .choice:enabled, [data-glass]'
  let layers: HTMLElement[] = []
  let frame = 0
  let target: Element | null = null
  let x = 0,
    y = 0
  function render() {
    frame = 0
    const boxes = []
    let el = target
    while (el && el !== document.body) {
      const glass = el.closest<HTMLElement>(selector)
      if (!glass) break
      boxes.push({ glass, rect: glass.getBoundingClientRect() })
      el = glass.parentElement
    }
    for (const old of layers) if (!boxes.some((entry) => entry.glass === old)) delete old.dataset.lit
    layers = []
    for (const { glass, rect } of boxes) {
      glass.style.setProperty('--light-x', Math.round(x - rect.left) + 'px')
      glass.style.setProperty('--light-y', Math.round(y - rect.top) + 'px')
      if (glass.dataset.lit === undefined) glass.dataset.lit = ''
      layers.push(glass)
    }
  }
  function reset() {
    cancelAnimationFrame(frame)
    target = null
    render()
  }
  function move(event: PointerEvent) {
    if (!fine.matches || reduce.matches || event.pointerType !== 'mouse') return
    target = event.target instanceof Element ? event.target : null
    x = event.clientX
    y = event.clientY
    if (!frame) frame = requestAnimationFrame(render)
  }
  const events = new AbortController()
  const opts = { signal: events.signal, passive: true }
  document.addEventListener('pointermove', move, opts)
  document.addEventListener('pointerover', move, opts)
  document.addEventListener('pointerleave', reset, opts)
  window.addEventListener('blur', reset, opts)
  reduce.addEventListener('change', reset, opts)
  fine.addEventListener('change', reset, opts)
  return () => {
    events.abort()
    reset()
  }
}

/** A closed popover stops accepting input at once but can finish its exit or reopen in place. */
export function usePresence(open: boolean, duration: number) {
  const [mounted, setMounted] = useState(open)
  useLayoutEffect(() => {
    if (open) {
      setMounted(true)
      return
    }
    if (!mounted) return
    const ms = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : duration
    if (!ms) {
      setMounted(false)
      return
    }
    const timer = window.setTimeout(() => setMounted(false), ms)
    return () => clearTimeout(timer)
  }, [open, mounted, duration])
  return open || mounted
}

/** Animate a single absolute indicator. Relayout and initial paint snap into place. */
export function useIndicator(ref: RefObject<HTMLElement | null>, selector: string) {
  useLayoutEffect(() => {
    if (!ref.current) return
    const group = ref.current
    function place(animate = false) {
      const target = group.querySelector<HTMLElement>(selector)
      if (!target?.offsetWidth) {
        delete group.dataset.indicator
        return
      }
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = target
      const style = group.style
      if (!animate) group.setAttribute('data-snap', '')
      style.setProperty('--indicator-x', x + 'px')
      style.setProperty('--indicator-y', y + 'px')
      style.setProperty('--indicator-w', w + 'px')
      style.setProperty('--indicator-h', h + 'px')
      group.dataset.indicator = ''
      if (!animate) {
        void group.offsetWidth
        delete group.dataset.snap
      }
    }
    const resize = new ResizeObserver(() => place())
    const watch = () => {
      resize.disconnect()
      resize.observe(group)
      for (const item of group.children) resize.observe(item)
    }
    watch()
    place()
    const monitor = new MutationObserver((changes) => {
      const layout = changes.some((c) => c.type === 'childList')
      if (layout) watch()
      place(!layout)
    })
    monitor.observe(group, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-pressed', 'aria-current'],
    })
    return () => {
      resize.disconnect()
      monitor.disconnect()
    }
  }, [ref, selector])
}
