import { useState } from 'react'
import { LampDesk } from 'lucide-react'
import { DeviceGroup, PowerRow, RangeField, Slider, TonePicker, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, power] = useState(true)
  const [value, set] = useState(70)
  const [tone, choose] = useState('#ffefcc')
  const brightness = t('亮度', 'Brightness')
  const lamp = t('书桌灯', 'Desk lamp')
  return (
    <DeviceGroup aria-label={lamp}>
      <PowerRow
        label={lamp}
        icon={LampDesk}
        checked={on}
        onChange={power}
        value={on ? value + '%' : t('关闭', 'Off')}
      />
      <RangeField label={brightness} value={(on ? value : 0) + '%'}>
        <Slider
          aria-label={brightness}
          value={value}
          disabled={!on}
          onChange={(e) => set(e.currentTarget.valueAsNumber)}
        />
      </RangeField>
      <TonePicker value={tone} disabled={!on} onChange={choose} />
    </DeviceGroup>
  )
}
