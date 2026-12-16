import { useState } from 'react'
import { Sun } from 'lucide-react'
import { Slider, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, set] = useState(68)
  return (
    <Slider
      variant="filled"
      icon={Sun}
      aria-label={t('亮度', 'Brightness')}
      value={value}
      onChange={(e) => set(e.currentTarget.valueAsNumber)}
    />
  )
}
