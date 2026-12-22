import { useState } from 'react'
import { Bot, Camera, ToggleRight } from 'lucide-react'
import { DevicePin, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [choice, choose] = useState(2)
  const pins = [
    [Bot, t('扫地机器人', 'Robot vacuum'), true],
    [Camera, t('摄像头', 'Camera'), false],
    [ToggleRight, t('智能开关', 'Wall switch'), true],
  ] as const
  return (
    <div data-tools="" style={{ position: 'relative', width: 168, height: 44 }}>
      {pins.map(([icon, label, on], i) => (
        <DevicePin
          key={i}
          appearance="pearl"
          deviceId={'demo-' + i}
          icon={icon}
          label={label + ' · ' + (on ? t('开', 'On') : t('关', 'Off'))}
          on={on}
          selected={choice === i}
          style={{ left: i * 62, width: 44, height: 44 }}
          onClick={() => choose(i)}
        />
      ))}
    </div>
  )
}
