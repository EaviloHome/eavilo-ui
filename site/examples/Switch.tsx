import { useId, useState } from 'react'
import { Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, change] = useState(true)
  const hint = useId()
  return (
    <div>
      <Switch label={t('智能吸附', 'Snapping')} on={on} change={change} aria-describedby={hint} />
      <small id={hint}>{t('拖动时自动对齐。', 'Align objects as you drag.')}</small>
    </div>
  )
}
