import { useState } from 'react'
import { Bed, Sofa, Utensils } from 'lucide-react'
import { TreeItem, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [selected, select] = useState(0)
  const rooms = [
    { icon: Sofa, name: t('客厅', 'Living room'), area: '26.8' },
    { icon: Utensils, name: t('餐厅', 'Dining room'), area: '12.0' },
    { icon: Bed, name: t('卧室', 'Bedroom'), area: '17.5' },
  ]
  return (
    <div role="group" aria-label={t('房间', 'Rooms')}>
      {rooms.map(({ icon: Glyph, name, area }, index) => (
        <TreeItem key={index} active={selected === index} onClick={() => select(index)}>
          <Glyph size={16} />
          <span className="ellipsis" title={name}>
            {name}
          </span>
          <small className="numeric">{area} m²</small>
        </TreeItem>
      ))}
    </div>
  )
}
