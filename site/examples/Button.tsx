import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [saved, setSaved] = useState(false)
  return (
    <Inline>
      <Button type="button" onClick={() => setSaved(false)}>
        {t('取消', 'Cancel')}
      </Button>
      <Button type="button" variant="primary" onClick={() => setSaved(true)}>
        {saved && <Check size={15} />}
        {saved ? t('已保存', 'Saved') : t('保存', 'Save')}
      </Button>
    </Inline>
  )
}
