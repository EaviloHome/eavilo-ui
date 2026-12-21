import { useRef, useState } from 'react'
import { ArrowLeftRight, Columns2 } from 'lucide-react'
import { Button, Icon, LiquidSplit, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const anchor = useRef<HTMLButtonElement>(null)
  const [split, setSplit] = useState(false)
  const [swapped, setSwapped] = useState(false)
  return (
    <Stack>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Button
          ref={anchor}
          type="button"
          variant="primary"
          aria-pressed={split}
          onClick={() => setSplit(!split)}
        >
          <Columns2 size={16} aria-hidden />
          {t('分屏', 'Split view')}
        </Button>
        <LiquidSplit visible={split} anchor={anchor}>
          <Icon
            icon={ArrowLeftRight}
            label={t('交换视图', 'Swap panes')}
            onClick={() => setSwapped(!swapped)}
          />
        </LiquidSplit>
      </div>
      <output className="muted numeric" style={{ textAlign: 'center', fontSize: 'var(--sm)' }}>
        {!split
          ? t('单屏 · 2D', '2D only')
          : swapped
            ? t('左侧 3D · 右侧 2D', '3D left · 2D right')
            : t('左侧 2D · 右侧 3D', '2D left · 3D right')}
      </output>
    </Stack>
  )
}
