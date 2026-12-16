import { useState } from 'react'
import { ColorPicker, Stack, Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [color, setColor] = useState('#ff8000')
  const [disabled, setDisabled] = useState(false)
  return (
    <Stack>
      <ColorPicker value={color} onChange={setColor} disabled={disabled} />
      <Switch label={t('禁用', 'Disabled')} on={disabled} change={setDisabled} />
    </Stack>
  )
}
