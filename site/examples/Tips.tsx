import { useState } from 'react'
import { Button, Inline, Tips, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [side, set] = useState(0)
  return (
    <Inline data-tools>
      <Button
        type="button"
        variant={side === 0 ? 'default' : 'plain'}
        data-tip={t('切换到平面图', 'Switch to plan')}
        data-keyhint="1"
        onClick={() => set(0)}
      >
        2D
      </Button>
      <Button
        type="button"
        variant={side === 1 ? 'default' : 'plain'}
        data-tip={t('切换到三维视图', 'Switch to model')}
        data-keyhint="2"
        onClick={() => set(1)}
      >
        3D
      </Button>
    </Inline>
  )
}
// Mount once in the application shell.
export function TooltipRoot({ reflections = true }: { reflections?: boolean }) {
  return <Tips reflections={reflections} />
}
