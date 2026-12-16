import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Icon, Inline, RollingNumber, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [zoom, set] = useState(100)
  return (
    <Surface style={{ padding: 4 }}>
      <Inline data-tools>
        <Icon
          icon={Minus}
          label={t('缩小', 'Zoom out')}
          disabled={zoom <= 50}
          onClick={() => set(zoom - 10)}
        />
        <output className="numeric" style={{ minWidth: '5ch', textAlign: 'center' }}>
          <RollingNumber value={zoom} suffix="%" />
        </output>
        <Icon
          icon={Plus}
          label={t('放大', 'Zoom in')}
          disabled={zoom >= 200}
          onClick={() => set(zoom + 10)}
        />
      </Inline>
    </Surface>
  )
}
