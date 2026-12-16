import { Inline, Spinner, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Inline role="status">
      <Spinner aria-hidden />
      {t('正在保存…', 'Saving…')}
    </Inline>
  )
}
