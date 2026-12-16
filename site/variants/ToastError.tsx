import { useState } from 'react'
import { Button, Toast, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [failure, set] = useState(false)
  return (
    <>
      <Button type="button" onClick={() => set(true)}>
        {t('模拟失败', 'Simulate failure')}
      </Button>
      {failure && (
        <Toast error>
          {t('保存失败', 'Save failed')}
          <Button type="button" size="small" onClick={() => set(false)}>
            {t('重试', 'Retry')}
          </Button>
        </Toast>
      )}
    </>
  )
}
