import { useState } from 'react'
import { Select, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [room, choose] = useState('living')
  return (
    <Select
      aria-label={t('选择房间', 'Choose room')}
      value={room}
      onChange={(e) => choose(e.currentTarget.value)}
    >
      <option value="living">{t('客厅', 'Living room')}</option>
      <option value="study">{t('书房', 'Study')}</option>
      <option value="bed">{t('卧室', 'Bedroom')}</option>
    </Select>
  )
}
