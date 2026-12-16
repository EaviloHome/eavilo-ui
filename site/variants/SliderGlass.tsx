import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { Inline, Slider, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, set] = useState(68)
  return (
    <Inline style={{ gap: 12 }}>
      <Volume2 size={17} aria-hidden />
      <Slider
        variant="glass"
        aria-label={t('音量', 'Volume')}
        value={value}
        min={0}
        max={100}
        onChange={(e) => set(e.currentTarget.valueAsNumber)}
      />
      <output className="numeric" style={{ minWidth: '5ch', textAlign: 'end' }}>
        {value}%
      </output>
    </Inline>
  )
}
