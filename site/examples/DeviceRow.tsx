import { useState } from 'react'
import { LampCeiling } from 'lucide-react'
import { DeviceRow, Dialog, PowerRow, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, set] = useState(true)
  const [open, show] = useState(false)
  const label = t('吸顶灯', 'Ceiling light')
  const value = on ? '80%' : t('关闭', 'Off')
  return (
    <>
      <DeviceRow
        deviceId="light"
        icon={LampCeiling}
        label={label}
        location={t('客厅', 'Lounge')}
        value={value}
        checked={on}
        onChange={set}
        onInspect={() => show(true)}
      />
      {open && (
        <Dialog title={label} onClose={() => show(false)}>
          <PowerRow
            icon={LampCeiling}
            label={t('电源', 'Power')}
            value={value}
            checked={on}
            onChange={set}
          />
        </Dialog>
      )}
    </>
  )
}
