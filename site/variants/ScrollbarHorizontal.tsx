import { Scrollbar, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const readings = [
    { room: t('客厅', 'Living room'), values: [20, 19, 20, 22, 24, 25, 23, 22] },
    { room: t('餐厅', 'Dining room'), values: [21, 20, 21, 22, 23, 24, 23, 22] },
    { room: t('厨房', 'Kitchen'), values: [20, 19, 21, 24, 26, 23, 26, 22] },
    { room: t('主卧', 'Main bedroom'), values: [21, 21, 22, 23, 24, 24, 23, 21] },
    { room: t('书房', 'Study'), values: [19, 18, 19, 22, 24, 24, 23, 22] },
    { room: t('客卧', 'Guest room'), values: [18, 17, 18, 20, 21, 22, 21, 19] },
    { room: t('阳台', 'Balcony'), values: [16, 15, 16, 22, 26, 27, 24, 21] },
  ]
  return (
    <Surface
      role="region"
      aria-label={t('室温记录', 'Temperature log')}
      tabIndex={0}
      style={{ width: '100%', maxHeight: 180, overflowY: 'auto' }}
    >
      <div
        role="group"
        aria-label={t('按时间查看', 'Browse by time')}
        tabIndex={0}
        style={{ overflowX: 'auto', paddingBottom: 12, outlineOffset: -2 }}
      >
        <table
          className="numeric"
          style={{
            width: 832,
            tableLayout: 'fixed',
            borderSpacing: '20px 12px',
            textAlign: 'center',
            fontSize: 'var(--sm)',
          }}
        >
          <thead>
            <tr>
              <th scope="col" style={{ width: 112 }}>
                {t('房间', 'Room')}
              </th>
              {['00', '03', '06', '09', '12', '15', '18', '21'].map((hour) => (
                <th key={hour} scope="col">
                  {hour}:00
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {readings.map(({ room, values }) => (
              <tr key={room}>
                <th scope="row">{room}</th>
                {values.map((value, i) => (
                  <td className="muted" key={i}>
                    {value} °C
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <Scrollbar visibility="always" />
      </div>
      <Scrollbar visibility="always" />
    </Surface>
  )
}
