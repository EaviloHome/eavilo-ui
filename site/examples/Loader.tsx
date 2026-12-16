import { useState } from 'react'
import { Loader, RangeField, Slider, Stack, Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [progress, setProgress] = useState(58)
  const [fullLogo, setFullLogo] = useState(true)
  const label = t('加载进度', 'Loading progress')
  return (
    <Stack>
      <div style={{ display: 'grid', placeItems: 'center', height: 56 }}>
        <Loader size={56} progress={progress} fullLogo={fullLogo} alt={label} />
      </div>
      <RangeField label={label} value={progress + '%'}>
        <Slider
          aria-label={label}
          value={progress}
          onChange={(e) => setProgress(e.currentTarget.valueAsNumber)}
        />
      </RangeField>
      <Switch label={t('完整 Logo', 'Full logo')} on={fullLogo} change={setFullLogo} />
    </Stack>
  )
}
