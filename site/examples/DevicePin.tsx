import { useState } from 'react'
import { Lightbulb, Fan, LampFloor } from 'lucide-react'
import { DevicePin, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [choice, choose] = useState(2)
  const pins = [
    [Lightbulb, t('顶灯', 'Ceiling light'), true],
    [Fan, t('风扇', 'Fan'), false],
    [LampFloor, t('落地灯', 'Floor lamp'), true],
  ] as const
  return (
    <div style={{ position: 'relative', width: 150, height: 30 }}>
      {pins.map(([icon, label, on], i) => (
        <DevicePin
          key={i}
          deviceId={'demo-' + i}
          icon={icon}
          label={label}
          on={on}
          selected={choice === i}
          style={{ left: i * 60 }}
          onClick={() => choose(i)}
        />
      ))}
    </div>
  )
}
