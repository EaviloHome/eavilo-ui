import { useState } from 'react'
import { Segment, Segments, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [local, set] = useState(true)
  return (
    <Segments aria-label={t('资产来源', 'Assets')}>
      <Segment active={local} onClick={() => set(true)}>
        {t('我的', 'Mine')}
      </Segment>
      <Segment active={!local} onClick={() => set(false)}>
        {t('内置', 'Built-in')}
      </Segment>
    </Segments>
  )
}
