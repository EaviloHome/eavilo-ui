import { useState } from 'react'
import { ColorInput, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, change] = useState('#edce91')
  return (
    <Inline>
      <ColorInput
        aria-label={t('自选颜色', 'Custom color')}
        value={value}
        onChange={(e) => change(e.currentTarget.value)}
      />
      <output className="numeric">{value.toUpperCase()}</output>
    </Inline>
  )
}
