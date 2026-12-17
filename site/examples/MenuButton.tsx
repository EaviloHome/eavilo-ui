import { useState } from 'react'
import { Check, House } from 'lucide-react'
import { MenuButton, MenuItem, Pop, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [home, choose] = useState(0)
  const homes = [t('栖木公寓', 'Grove Apartment'), t('湖畔小屋', 'Lake House')]
  return (
    <Pop
      placement="replace"
      side="start"
      button={(open) => <MenuButton icon={House} label={homes[home]} expanded={open} />}
    >
      {(close) =>
        homes.map((name, i) => (
          <MenuItem
            key={i}
            aria-pressed={i === home}
            onClick={() => {
              choose(i)
              close()
            }}
          >
            {name}
            {i === home && <Check size={15} aria-hidden />}
          </MenuItem>
        ))
      }
    </Pop>
  )
}
