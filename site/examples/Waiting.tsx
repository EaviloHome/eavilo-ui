import { useState } from 'react'
import { Stack, Switch, Waiting, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [fullLogo, setFullLogo] = useState(false)
  return (
    <Stack>
      <Waiting fullLogo={fullLogo} />
      <Switch label={t('完整 Logo', 'Full logo')} on={fullLogo} change={setFullLogo} />
    </Stack>
  )
}
