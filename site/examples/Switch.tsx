import { useState } from 'react'
import { Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, change] = useState(true)
  return <Switch label={t('智能吸附', 'Snapping')} on={on} change={change} />
}
