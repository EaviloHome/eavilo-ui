import { Info } from 'lucide-react'
import { Hint, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Hint>
      <Info size={15} aria-hidden />
      {t('发布后，家庭成员就能看到更新。', 'Publish to share updates with your household.')}
    </Hint>
  )
}
