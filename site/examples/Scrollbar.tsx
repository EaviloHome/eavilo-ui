import { Row, Scrollbar, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const rooms = [
    [t('客厅', 'Living room'), '26.8'],
    [t('餐厅', 'Dining room'), '12.0'],
    [t('主卧', 'Main bedroom'), '17.5'],
    [t('书房', 'Study'), '10.2'],
    [t('厨房', 'Kitchen'), '8.4'],
    [t('阳台', 'Balcony'), '5.6'],
  ]
  return (
    <Surface
      role="region"
      aria-label={t('房间面积', 'Room areas')}
      tabIndex={0}
      style={{ maxHeight: 120, overflowY: 'auto', padding: '8px 20px' }}
    >
      {rooms.map(([name, area]) => (
        <Row key={name} title={name}>
          <span className="numeric">{area} m²</span>
        </Row>
      ))}
      <Scrollbar />
    </Surface>
  )
}
