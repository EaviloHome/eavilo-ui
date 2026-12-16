import { useLayoutEffect, useRef } from 'react'

// The outgoing face sits exactly one line above or below the incoming face.
// They travel together, including the small overshoot at the end of the roll.
function roll(reel: HTMLElement, from: string, to: string, direction: number) {
  const active = reel.getAnimations()[0]
  let start = direction
  if (active) {
    const height = reel.getBoundingClientRect().height
    const transform = getComputedStyle(reel).transform
    const offset = height && transform !== 'none' ? new DOMMatrixReadOnly(transform).m42 / height : 0
    const previousDirection = Number(reel.dataset.direction)
    if (direction === previousDirection && Math.abs(offset) > 0.5) {
      // During continuous zoom, update the incoming face instead of queuing every tick.
      return
    }
    if (to === reel.dataset.from) start = offset - previousDirection
    else if (Math.abs(offset) < 0.5) start += offset
    else from = reel.dataset.from ?? from
    active.cancel()
  }
  reel.dataset.from = from
  reel.dataset.direction = String(direction)
  const translate = (lines: number) => `translateY(${lines * 100}%)`
  const animation = reel.animate(
    [
      { transform: translate(start), easing: 'cubic-bezier(.31,.08,.28,1)' },
      { transform: translate(-direction * 0.11), offset: 0.61, easing: 'ease-in-out' },
      { transform: translate(direction * 0.03), offset: 0.84, easing: 'ease-out' },
      { transform: translate(0) },
    ],
    { duration: active ? 265 : 375 },
  )
  animation.onfinish = animation.oncancel = () => {
    if (reel.getAnimations().some((a) => a !== animation)) return
    delete reel.dataset.from
    delete reel.dataset.direction
  }
}

/** One accessible, immediately updated reading. Only the visual faces roll. */
export function RollingNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const strip = useRef<HTMLSpanElement>(null)
  const previous = useRef(value)
  const text = String(value)
  useLayoutEffect(() => {
    const row = strip.current!
    const from = String(previous.current)
    const direction = Math.sign(value - previous.current)
    previous.current = value
    if (!direction || !row.animate) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      row.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
      return
    }
    // If the precision or digit count changes, keep the entire reading together.
    if (
      from.length !== text.length ||
      from.indexOf('.') !== text.indexOf('.') ||
      row.getAnimations().length
    ) {
      for (const column of row.children) column.getAnimations().forEach((a) => a.cancel())
      roll(row, from, text, direction)
      return
    }
    Array.from(row.children).forEach((column, index) => {
      if (from[index] !== text[index]) roll(column as HTMLElement, from[index], text[index], direction)
    })
  }, [value, text])
  return (
    <span className="rolling-number numeric" dir="ltr">
      <span className="roll-window">
        <span className="roll-value">{text}</span>
        <span aria-hidden="true" className="roll-strip" ref={strip}>
          {Array.from(text, (digit, index) => (
            <span key={index} data-digit={digit} />
          ))}
        </span>
      </span>
      {suffix}
    </span>
  )
}
