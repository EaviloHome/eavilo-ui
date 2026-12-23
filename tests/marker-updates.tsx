import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { forwardRef } from 'react'
import { LampDesk, Camera, type LucideProps } from 'lucide-react'
import { LightPin } from '../src/components/LightPin'
import { DeviceBadge, DevicePin } from '../src/components/Markers'

let renders = 0
const Counted = forwardRef<SVGSVGElement, LucideProps>((props, ref) => {
  renders++
  return <LampDesk {...props} ref={ref} />
})

const items = Array.from({ length: 48 }, (_, i) => i)
const root = createRoot(document.body)
let frame = 0
let action = ''
function update(kind: string, icon = LampDesk, size = 32) {
  const step = ++frame
  const markers = items.map((i) => {
    const on = (i + (step % items.length === i ? 1 : 0)) % 2 === 0
    const props = {
      icon,
      on,
      selected: i === step % items.length,
      label: '灯 ' + i + (on ? ' · 开' : ' · 关'),
    }
    const x = (i % 12) * 52 + (step % 26)
    const click = () => {
      action = String(step)
    }
    if (kind === 'badge')
      return (
        <DeviceBadge
          key={i}
          {...props}
          appearance="solid"
          size={size}
          transform={`translate(${x} 24)`}
        />
      )
    if (kind === 'pin')
      return <DevicePin key={i} {...props} deviceId={String(i)} appearance="pearl" onClick={click} />
    return (
      <LightPin
        key={i}
        {...props}
        variant="plan"
        style={{ transform: `translateX(${x}px)` }}
        onSelect={click}
        onChange={click}
      />
    )
  })
  flushSync(() => root.render(kind === 'badge' ? <svg>{markers}</svg> : markers))
}

export function measure(kind: string) {
  function sample() {
    const t = performance.now()
    for (let i = 0; i < 20; i++) update(kind)
    return performance.now() - t
  }
  for (let i = 0; i < 3; i++) sample()
  const times = Array.from({ length: 21 }, sample).sort((a, b) => a - b)
  renders = 0
  update(kind, Counted)
  const initial = renders
  renders = 0
  for (let i = 0; i < 20; i++) update(kind, Counted)
  const repeated = renders

  // Replacing the icon, shrinking to a dot and crossing the size threshold must still work.
  if (kind === 'badge') {
    update(kind, Counted, 16)
    if (document.querySelector('.badge-face svg')) throw Error('Expected a dot')
  }
  update(kind, Camera, 24)
  const el = document.body.firstElementChild!
  if (kind !== 'badge') (el as HTMLButtonElement).click()
  return {
    initial,
    repeated,
    p50: times[10].toFixed(1),
    p95: times[19].toFixed(1),
    label: '灯 0' + (frame % items.length === 0 ? ' · 关' : ' · 开'),
    frame,
    action,
  }
}
