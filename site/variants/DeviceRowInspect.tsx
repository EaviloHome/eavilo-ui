import { useState } from 'react'
import { Thermometer } from 'lucide-react'
import { DeviceRow, Dialog, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [open, setOpen] = useState(false)
  const label = t('温湿度传感器', 'Climate sensor')
  const room = t('卧室', 'Bedroom')
  return (
    <>
      <DeviceRow
        deviceId="bedroom-climate"
        icon={Thermometer}
        label={label}
        location={room}
        value="23.5 °C · 48%"
        checked
        onInspect={() => setOpen(true)}
      />
      {open && (
        <Dialog title={label} subtitle={room} onClose={() => setOpen(false)}>
          <p>{t('温度 23.5 °C，相对湿度 48%。', 'Temperature 23.5 °C, relative humidity 48%.')}</p>
        </Dialog>
      )}
    </>
  )
}
