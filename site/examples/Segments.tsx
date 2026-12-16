import { useState } from 'react'
import { Box, PanelsLeftBottom, Columns2 } from 'lucide-react'
import { Segment, Segments, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [mode, setMode] = useState('3D')
  return (
    <Segments aria-label={t('视图模式', 'View mode')}>
      <Segment active={mode === '2D'} onClick={() => setMode('2D')}>
        <PanelsLeftBottom size={15} />
        2D
      </Segment>
      <Segment active={mode === '3D'} onClick={() => setMode('3D')}>
        <Box size={15} />
        3D
      </Segment>
      <Segment
        active={mode === 'split'}
        aria-label={t('分屏', 'Split view')}
        onClick={() => setMode('split')}
      >
        <Columns2 size={15} />
      </Segment>
    </Segments>
  )
}
