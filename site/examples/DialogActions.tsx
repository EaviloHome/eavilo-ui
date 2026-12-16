import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button, DialogActions, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [ok, set] = useState(false)
  return (
    <DialogActions>
      <Button type="button" variant="plain" onClick={() => set(false)}>
        {t('取消', 'Cancel')}
      </Button>
      <Button type="button" variant="primary" onClick={() => set(true)}>
        {ok && <Check size={14} />}
        {ok ? t('已确认', 'Confirmed') : t('确认', 'Confirm')}
      </Button>
    </DialogActions>
  )
}
