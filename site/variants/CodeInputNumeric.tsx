import { useState } from 'react'
import { CodeInput, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [code, change] = useState('')
  return (
    <label>
      {t('四位验证码', 'Four-digit code')}
      <CodeInput value={code} onValueChange={change} mode="numeric" length={4} groupSize={0} />
    </label>
  )
}
