import { Fold, Row, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Fold label={t('房间', 'Rooms')} count={2} initial>
      <Row title={t('客厅', 'Living room')}>31 m²</Row>
      <Row title={t('卧室', 'Bedroom')}>18 m²</Row>
    </Fold>
  )
}
