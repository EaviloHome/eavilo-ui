import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button, Failed, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [ready, set] = useState(false)
  return ready ? (
    <Button type="button" onClick={() => set(false)}>
      <Check size={16} />
      {t('已恢复，重置演示', 'Restored · Reset')}
    </Button>
  ) : (
    <Failed message={t('暂时无法载入家庭。', 'Unable to load homes.')} retry={() => set(true)} />
  )
}
