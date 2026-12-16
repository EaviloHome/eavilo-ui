import { useState } from 'react'
import { Num, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [height, set] = useState(2.8)
  return (
    <Num label={t('层高', 'Floor height')} value={height} min={1800} max={6000} unit="mm" change={set} />
  )
}
