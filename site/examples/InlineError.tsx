import { useId, useState } from 'react'
import { InlineError, Input, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [name, change] = useState('')
  const id = useId()
  const invalid = !name.trim()
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <Input
        aria-label={t('设备名称', 'Device name')}
        aria-invalid={invalid}
        aria-describedby={invalid ? id : undefined}
        value={name}
        placeholder={t('设备名称', 'Device name')}
        onChange={(e) => change(e.currentTarget.value)}
      />
      {invalid && <InlineError id={id}>{t('请填写设备名称。', 'Enter a device name.')}</InlineError>}
    </div>
  )
}
