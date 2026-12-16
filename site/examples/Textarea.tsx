import { Textarea, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Textarea
      rows={2}
      maxLength={160}
      aria-label={t('设计需求', 'Design brief')}
      placeholder={t('描述理想中的客厅…', 'Describe your living room…')}
    />
  )
}
