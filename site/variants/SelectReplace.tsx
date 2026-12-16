import { useState } from 'react'
import { Layers } from 'lucide-react'
import { Select, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [floor, setFloor] = useState('1')
  return (
    <Select
      label={t('楼层', 'Level')}
      icon={Layers}
      placement="replace"
      value={floor}
      onValueChange={setFloor}
      options={[
        { value: '1', label: t('一层', 'Ground floor') },
        { value: '2', label: t('二层', 'Upper floor') },
        { value: 'roof', label: t('屋顶', 'Roof'), disabled: true },
      ]}
    />
  )
}
