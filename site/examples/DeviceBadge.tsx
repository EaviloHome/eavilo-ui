import { Lightbulb, AirVent, Blinds } from 'lucide-react'
import { DeviceBadge, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <svg
      width={162}
      height={48}
      viewBox="0 0 162 48"
      role="img"
      aria-label={t('设备图例', 'Device legend')}
    >
      <DeviceBadge
        icon={Lightbulb}
        label={t('吸顶灯', 'Light')}
        on
        size={30}
        transform="translate(24 24)"
      />
      <DeviceBadge
        icon={AirVent}
        label={t('空调', 'AC')}
        on={false}
        size={30}
        transform="translate(81 24)"
      />
      <DeviceBadge
        icon={Blinds}
        label={t('窗帘', 'Curtains')}
        on
        selected
        size={30}
        transform="translate(138 24)"
      />
    </svg>
  )
}
