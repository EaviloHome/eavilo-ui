import { useState } from 'react'
import { Stack, Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [grid, setGrid] = useState(true)
  const [dims, setDims] = useState(false)
  return (
    <Stack>
      <Switch label={t('显示网格', 'Grid')} on={grid} change={setGrid} />
      <Switch label={t('尺寸标注', 'Dimensions')} on={dims} change={setDims} />
    </Stack>
  )
}
