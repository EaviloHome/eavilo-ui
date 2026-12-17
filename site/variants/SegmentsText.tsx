import { useState } from 'react'
import { Segments, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [source, setSource] = useState('mine')
  return (
    <Segments
      aria-label={t('资产来源', 'Asset source')}
      value={source}
      onValueChange={setSource}
      options={[
        { value: 'mine', label: t('我的', 'Mine') },
        { value: 'built-in', label: t('内置', 'Built-in') },
      ]}
    />
  )
}
