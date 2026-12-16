import { useState } from 'react'
import { LampDesk } from 'lucide-react'
import { DeviceBadge, RangeField, Slider, Stack, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [size, set] = useState(20)
  const label = t('直径', 'Diameter')
  return (
    <Stack>
      <svg width={196} height={52} viewBox="0 0 196 52" role="img" aria-label={t('书桌灯', 'Desk lamp')}>
        <DeviceBadge
          label={t('桌灯', 'Lamp')}
          transform="translate(98 26)"
          size={size}
          on
          icon={LampDesk}
        />
      </svg>
      <RangeField label={label} value={size}>
        <Slider
          aria-label={label}
          min={10}
          max={42}
          value={size}
          onChange={(e) => set(e.currentTarget.valueAsNumber)}
        />
      </RangeField>
    </Stack>
  )
}
