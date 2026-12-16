import { Row, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Row title={t('套内面积', 'Net area')}>
      <span className="numeric">92.6 m²</span>
    </Row>
  )
}
