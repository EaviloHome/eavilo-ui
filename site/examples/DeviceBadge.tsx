import { Bot, Camera, ToggleRight } from 'lucide-react'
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
        appearance="solid"
        icon={Bot}
        label={t('扫地机器人 · 开', 'Robot vacuum · On')}
        on
        size={32}
        transform="translate(27 27)"
      />
      <DeviceBadge
        appearance="solid"
        icon={Camera}
        label={t('摄像头 · 关', 'Camera · Off')}
        on={false}
        size={32}
        transform="translate(89 27)"
      />
      <DeviceBadge
        appearance="solid"
        icon={ToggleRight}
        label={t('智能开关 · 开', 'Wall switch · On')}
        on
        selected
        size={32}
        transform="translate(151 27)"
      />
    </svg>
  )
}
