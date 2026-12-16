import { useState } from 'react'
import { Box, PanelsLeftBottom, Columns2 } from 'lucide-react'
import { Segments, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [mode, setMode] = useState('3D')
  return (
    <Segments
      aria-label={t('视图模式', 'View mode')}
      value={mode}
      onValueChange={setMode}
      options={[
        {
          value: '2D',
          label: (
            <>
              <PanelsLeftBottom size={15} />
              2D
            </>
          ),
        },
        {
          value: '3D',
          label: (
            <>
              <Box size={15} />
              3D
            </>
          ),
        },
        { value: 'split', label: <Columns2 size={15} />, 'aria-label': t('分屏', 'Split view') },
      ]}
    />
  )
}
