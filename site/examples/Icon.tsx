import { useState } from 'react'
import { MousePointer2, Hand, Pencil, Ruler } from 'lucide-react'
import { Icon, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [active, choose] = useState(0)
  const tools = [
    [MousePointer2, t('选择', 'Select'), 'V'],
    [Hand, t('平移', 'Pan'), 'H'],
    [Pencil, t('绘制', 'Draw'), 'D'],
    [Ruler, t('测量', 'Measure'), 'M'],
  ] as const
  return (
    <Inline data-tools>
      {tools.map(([icon, label, keys], i) => (
        <Icon
          key={keys}
          icon={icon}
          label={label}
          keys={keys}
          active={i === active}
          onClick={() => choose(i)}
        />
      ))}
    </Inline>
  )
}
