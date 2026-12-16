import { useState } from 'react'
import { LampDesk } from 'lucide-react'
import { Inline, Toggle, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, set] = useState(true)
  const name = t('阅读灯', 'Reading light')
  return (
    <Inline between>
      <Inline>
        <LampDesk size={18} />
        {name}
      </Inline>
      <Toggle checked={on} label={name} onChange={set} />
    </Inline>
  )
}
