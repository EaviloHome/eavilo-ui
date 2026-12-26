import { useState } from 'react'
import { RangeField, Slider, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, set] = useState(30)
  const label = t('从右侧收起的宽度', 'Width from the right')
  const props = {
    dir: 'rtl',
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(e.currentTarget.valueAsNumber),
  }
  return (
    <Stack>
      <RangeField label={label} value={value + '%'}>
        <Slider {...props} aria-label={label} aria-valuetext={value + '%'} />
      </RangeField>
      <Slider {...props} variant="filled" aria-label={t('填充宽度', 'Fill width')} />
    </Stack>
  )
}
