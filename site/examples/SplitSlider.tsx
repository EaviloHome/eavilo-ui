import { useState } from 'react'
import { SplitSlider, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [left, setLeft] = useState(80)
  const [right, setRight] = useState(35)
  return (
    <SplitSlider
      aria-label={t('左右进度', 'Left and right progress')}
      left={{ value: left, onChange: (e) => setLeft(e.currentTarget.valueAsNumber) }}
      right={{ value: right, onChange: (e) => setRight(e.currentTarget.valueAsNumber) }}
    />
  )
}
