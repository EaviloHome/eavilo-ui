import { useState } from 'react'
import { RangeField, Slider, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, set] = useState(62)
  const label = t('开合度', 'Curtain position')
  return (
    <RangeField label={label} value={value + '%'}>
      <Slider aria-label={label} value={value} onChange={(e) => set(e.currentTarget.valueAsNumber)} />
    </RangeField>
  )
}
