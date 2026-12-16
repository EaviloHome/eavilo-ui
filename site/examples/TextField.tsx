import { useState } from 'react'
import { TextField, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, change] = useState(t('阅读角', 'Reading nook'))
  return <TextField label={t('物品名称', 'Object name')} value={value} change={change} />
}
