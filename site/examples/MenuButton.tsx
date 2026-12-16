import { useState } from 'react'
import { House } from 'lucide-react'
import { MenuButton, MenuItem, Pop, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [home, choose] = useState(0)
  const homes = [t('栖木公寓', 'Grove Apartment'), t('湖畔小屋', 'Lake House')]
  return (
    <Pop button={(open) => <MenuButton icon={House} label={homes[home]} expanded={open} />}>
      {(close) =>
        homes.map((name, i) => (
          <MenuItem
            key={i}
            onClick={() => {
              choose(i)
              close()
            }}
          >
            {name}
          </MenuItem>
        ))
      }
    </Pop>
  )
}
