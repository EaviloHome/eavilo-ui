import { useState } from 'react'
import { Layers, Check } from 'lucide-react'
import { MenuButton, MenuItem, Pop, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [floor, choose] = useState(1)
  const name = (n: number) => t('第 ' + n + ' 层', 'Floor ' + n)
  return (
    <Pop
      side="start"
      button={(open) => <MenuButton expanded={open} icon={Layers} label={name(floor)} />}
    >
      {(close) =>
        [1, 2, 3].map((n) => (
          <MenuItem
            key={n}
            onClick={() => {
              choose(n)
              close()
            }}
          >
            {name(n)} {n === floor && <Check size={15} />}
          </MenuItem>
        ))
      }
    </Pop>
  )
}
