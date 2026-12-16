import { useState } from 'react'
import { LampFloor, Lightbulb, LampCeiling, Fan } from 'lucide-react'
import { DevicePin, PowerRow, Surface, useLocale } from '@eavilo/ui'
export default function Example({ image = './examples/grove.webp' }: { image?: string }) {
  const { t } = useLocale()
  const [selected, select] = useState(0)
  const [power, set] = useState([true, true, false, true])
  const pins = [
    { label: t('客厅落地灯', 'Floor lamp'), icon: LampFloor, left: '54%', top: '67%' },
    { label: t('餐厅吊灯', 'Dining light'), icon: LampCeiling, left: '61%', top: '35%' },
    { label: t('卧室风扇', 'Bedroom fan'), icon: Fan, left: '32%', top: '23%' },
    { label: t('厨房主灯', 'Kitchen light'), icon: Lightbulb, left: '73%', top: '48%' },
  ]
  const current = pins[selected]
  return (
    <div style={{ display: 'grid', justifyItems: 'center', width: '100%' }}>
      <div style={{ position: 'relative', width: '100%', maxWidth: 540 }}>
        <img width="100%" alt={t('示例住宅', 'Sample home')} src={image} />
        {pins.map(({ label, icon, left, top }, i) => (
          <DevicePin
            key={i}
            compact
            deviceId={'pin-' + i}
            label={label}
            icon={icon}
            on={power[i]}
            selected={i === selected}
            style={{ left, top, translate: '-50% -50%' }}
            onClick={() => select(i)}
          />
        ))}
      </div>
      <Surface style={{ padding: 12, width: '100%', maxWidth: 300 }}>
        <PowerRow
          label={current.label}
          icon={current.icon}
          checked={power[selected]}
          value={power[selected] ? t('开启', 'On') : t('关闭', 'Off')}
          onChange={(checked) => set((values) => values.map((v, i) => (i === selected ? checked : v)))}
        />
      </Surface>
    </div>
  )
}
