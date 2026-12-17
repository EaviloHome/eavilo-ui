import { useState } from 'react'
import { BookOpen, Check, Clapperboard, Moon } from 'lucide-react'
import { MenuButton, MenuItem, Pop, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [scene, choose] = useState(0)
  const scenes = [
    { icon: BookOpen, label: t('阅读', 'Reading') },
    { icon: Clapperboard, label: t('观影', 'Movie') },
    { icon: Moon, label: t('晚安', 'Bedtime') },
  ]
  return (
    <Pop placement="replace" button={(open) => <MenuButton {...scenes[scene]} expanded={open} />}>
      {(close) =>
        scenes.map(({ icon: Icon, label }, i) => (
          <MenuItem
            key={i}
            aria-pressed={i === scene}
            onClick={() => {
              choose(i)
              close()
            }}
          >
            <Icon size={16} aria-hidden />
            {label}
            {i === scene && <Check size={15} aria-hidden />}
          </MenuItem>
        ))
      }
    </Pop>
  )
}
