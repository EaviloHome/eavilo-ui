import { useState } from 'react'
import { LampDesk, Sun } from 'lucide-react'
import { DeviceGroup, PowerRow, Slider, TonePicker, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, power] = useState(true)
  const [value, set] = useState(42)
  const [tone, choose] = useState('#ffdfac')
  const brightness = t('亮度', 'Brightness')
  const lamp = t('书桌灯', 'Desk lamp')
  return (
    <DeviceGroup aria-label={lamp}>
      <PowerRow
        label={lamp}
        icon={LampDesk}
        checked={on}
        onChange={power}
        value={on ? t('书房', 'Study') : t('关闭', 'Off')}
      />
      <Slider
        variant="filled"
        icon={Sun}
        aria-label={brightness}
        value={on ? value : 0}
        disabled={!on}
        onChange={(e) => set(e.currentTarget.valueAsNumber)}
      />
      <TonePicker value={tone} disabled={!on} onChange={choose} />
    </DeviceGroup>
  )
}
