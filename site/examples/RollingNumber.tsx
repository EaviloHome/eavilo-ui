import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Icon, Inline, RollingNumber, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [speed, set] = useState(29)
  return (
    <Inline data-tools>
      <Icon
        icon={Minus}
        label={t('降低风速', 'Lower fan speed')}
        disabled={speed === 0}
        onClick={() => set(speed - 1)}
      />
      <output style={{ minWidth: '5ch', textAlign: 'center', fontSize: '1.25rem' }}>
        <RollingNumber value={speed} suffix="%" />
      </output>
      <Icon
        icon={Plus}
        label={t('提高风速', 'Raise fan speed')}
        disabled={speed === 100}
        onClick={() => set(speed + 1)}
      />
    </Inline>
  )
}
