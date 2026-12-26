import { useState } from 'react'
import { RangeField, Slider, SplitSlider, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [center, setCenter] = useState(35)
  const [left, setLeft] = useState(80)
  const [right, setRight] = useState(35)
  const label = t('中心点', 'Meeting point')
  return (
    <Stack>
      <RangeField label={label} value={center + '%'}>
        <Slider
          aria-label={label}
          aria-valuetext={center + '%'}
          min={1}
          max={99}
          value={center}
          onChange={(e) => setCenter(e.currentTarget.valueAsNumber)}
        />
      </RangeField>
      <SplitSlider
        aria-label={t('窗帘开度', 'Curtain opening')}
        center={center}
        outward
        left={{ value: left, onChange: (e) => setLeft(e.currentTarget.valueAsNumber) }}
        right={{ value: right, onChange: (e) => setRight(e.currentTarget.valueAsNumber) }}
      />
    </Stack>
  )
}
