import { Checkbox, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Inline>
      <label className="row">
        <Checkbox defaultChecked />
        {t('灯光', 'Lights')}
      </label>
      <label className="row">
        <Checkbox />
        {t('窗帘', 'Blinds')}
      </label>
    </Inline>
  )
}
