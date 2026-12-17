import { CopyButton, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Inline>
      <code>K7M 9QF</code>
      <CopyButton text="K7M9QF" label={t('复制短码', 'Copy code')} />
    </Inline>
  )
}
