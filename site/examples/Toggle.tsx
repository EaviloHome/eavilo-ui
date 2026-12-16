import { useState } from 'react'
import { Inline, Toggle, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [lights, setLights] = useState(true)
  const [fan, setFan] = useState(false)
  return (
    <Inline style={{ gap: 18 }}>
      <Toggle label={t('顶灯', 'Ceiling light')} checked={lights} onChange={setLights} />
      <Toggle label={t('风扇', 'Fan')} checked={fan} onChange={setFan} />
      <Toggle label={t('离线设备', 'Offline device')} disabled checked={false} onChange={() => {}} />
    </Inline>
  )
}
