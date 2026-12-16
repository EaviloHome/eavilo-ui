import { useState, useEffect } from 'react'
import { House, Moon } from 'lucide-react'
import { Inline, SceneButton, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [active, set] = useState('')
  useEffect(() => {
    if (!active) return
    const id = window.setTimeout(() => set(''), 1850)
    return () => window.clearTimeout(id)
  }, [active])
  return (
    <Inline>
      <SceneButton
        label={t('回家', 'Home')}
        icon={House}
        active={active === 'home'}
        onClick={() => set('home')}
      />
      <SceneButton
        label={t('晚安', 'Sleep')}
        icon={Moon}
        active={active === 'night'}
        onClick={() => set('night')}
      />
    </Inline>
  )
}
