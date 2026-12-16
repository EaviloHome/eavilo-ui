import { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { PowerRow, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, set] = useState(true)
  return (
    <PowerRow
      icon={Lightbulb}
      label={t('客厅主灯', 'Living room light')}
      checked={on}
      onChange={set}
      value={on ? '75%' : t('关闭', 'Off')}
    />
  )
}
