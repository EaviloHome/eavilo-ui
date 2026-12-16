import { useState } from 'react'
import { AirVent } from 'lucide-react'
import { DeviceGroup, PowerRow, RangeField, Thermostat, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [on, power] = useState(true)
  const [temp, set] = useState(24)
  const label = t('空调', 'Air conditioning')
  return (
    <DeviceGroup aria-label={label}>
      <PowerRow
        icon={AirVent}
        label={label}
        checked={on}
        onChange={power}
        value={on ? t('制冷', 'Cooling') : t('关闭', 'Off')}
      />
      <RangeField label={t('目标温度', 'Target temperature')} value={temp + ' °C'}>
        <Thermostat value={temp} onChange={set} disabled={!on} />
      </RangeField>
    </DeviceGroup>
  )
}
