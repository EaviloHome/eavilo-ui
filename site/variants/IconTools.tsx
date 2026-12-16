import { useState } from 'react'
import { Icon, Inline, useLocale } from '@eavilo/ui'
import { ZoomIn, ZoomOut } from 'lucide-react'
export default function Example() {
  const { t } = useLocale()
  const [zoom, set] = useState(100)
  const step = (n: number) => set((value) => Math.min(200, Math.max(20, value + n)))
  return (
    <Inline
      data-tools
      onKeyDown={(e) => {
        if (e.key === '+' || e.key === '-') {
          e.preventDefault()
          step(e.key === '+' ? 10 : -10)
        }
      }}
    >
      <Icon
        label={t('缩小', 'Zoom out')}
        icon={ZoomOut}
        keys="−"
        disabled={zoom <= 20}
        onClick={() => step(-10)}
      />
      <output className="numeric">{zoom}%</output>
      <Icon
        label={t('放大', 'Zoom in')}
        icon={ZoomIn}
        keys="+"
        disabled={zoom >= 200}
        onClick={() => step(10)}
      />
    </Inline>
  )
}
