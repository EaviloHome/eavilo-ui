import { Lightbulb, AirVent, Blinds } from 'lucide-react'
import { DeviceBadge, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <svg
      width={178}
      height={54}
      viewBox="0 0 178 54"
      role="img"
      aria-label={t('设备图例', 'Device legend')}
    >
      <DeviceBadge
        icon={Lightbulb}
        label={t('吸顶灯', 'Light')}
        on
        size={36}
        transform="translate(27 27)"
      />
      <DeviceBadge
        icon={AirVent}
        label={t('空调', 'AC')}
        on={false}
        size={36}
        transform="translate(89 27)"
      />
      <DeviceBadge
        icon={Blinds}
        label={t('窗帘', 'Curtains')}
        on
        selected
        size={36}
        transform="translate(151 27)"
      />
    </svg>
  )
}
