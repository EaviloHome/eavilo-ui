import { useState } from 'react'
import { Box, Check, FileJson } from 'lucide-react'
import { Choice, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [model, select] = useState(false)
  return (
    <Stack role="group" aria-label={t('导出格式', 'Export format')} style={{ gap: 8 }}>
      <Choice active={!model} onClick={() => select(false)}>
        <FileJson size={18} />
        {t('住宅工程', 'Project')}
        {!model && <Check size={16} />}
      </Choice>
      <Choice active={model} onClick={() => select(true)}>
        <Box size={18} />
        {t('三维模型', '3D model')}
        {model && <Check size={16} />}
      </Choice>
    </Stack>
  )
}
