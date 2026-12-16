import { useState } from 'react'
import { Input, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, change] = useState('')
  return (
    <Input
      aria-label={t('家庭名称', 'Home name')}
      placeholder={t('请输入家庭名称', 'Enter a home name')}
      value={value}
      onChange={(e) => change(e.currentTarget.value)}
    />
  )
}
