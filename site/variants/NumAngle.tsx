import { useState } from 'react'
import { Num, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [angle, set] = useState(30)
  return (
    <Num
      label={t('旋转角度', 'Rotation')}
      value={angle}
      min={-180}
      max={180}
      step={15}
      unit="°"
      change={set}
    />
  )
}
