import { useState } from 'react'
import { Star, Check } from 'lucide-react'
import { MenuItem, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [saved, save] = useState(false)
  return (
    <Surface style={{ padding: 6 }}>
      <MenuItem aria-pressed={saved} onClick={() => save(!saved)}>
        {saved ? <Check size={16} /> : <Star size={16} />}
        {saved ? t('已收藏', 'Saved') : t('加入收藏', 'Add to favorites')}
      </MenuItem>
    </Surface>
  )
}
