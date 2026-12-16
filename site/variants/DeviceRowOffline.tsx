import { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { DeviceRow, Dialog, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [open, set] = useState(false)
  const label = t(
    '二楼书房窗边阅读区的嵌入式调光灯',
    'Dimmable reading light by the upstairs study window',
  )
  return (
    <>
      <DeviceRow
        deviceId="reading"
        label={label}
        icon={Lightbulb}
        location={t('书房', 'Study')}
        value={t('离线', 'Offline')}
        checked={false}
        disabled
        onChange={() => {}}
        onInspect={() => set(true)}
      />
      {open && (
        <Dialog title={label} onClose={() => set(false)}>
          <p>{t('设备离线，暂时无法操作。', 'The device is offline. Controls are unavailable.')}</p>
        </Dialog>
      )}
    </>
  )
}
