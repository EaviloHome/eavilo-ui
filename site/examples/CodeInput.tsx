import { useState } from 'react'
import { CodeInput, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [code, change] = useState('')
  const [invalid, warn] = useState(false)
  return (
    <label>
      {t('六位验证码', 'Six-character code')}
      <CodeInput
        value={code}
        aria-invalid={invalid}
        onInvalidInput={() => warn(true)}
        onValueChange={(value) => {
          warn(false)
          change(value)
        }}
      />
      {invalid && (
        <span role="alert" className="error">
          {t(
            '请核对验证码，输入六位英文字母或数字。',
            'Check your code and enter six letters or digits.',
          )}
        </span>
      )}
    </label>
  )
}
