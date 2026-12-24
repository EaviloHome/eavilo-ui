import { useState } from 'react'
import { LampDesk, LampFloor } from 'lucide-react'
import { LightSwitch, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [power, setPower] = useState({ plan: true, room: false })
  const lights = [
    ['plan', t('2D · 实色', '2D · Solid'), LampDesk, t('台灯', 'Desk lamp')],
    ['room', t('3D · 柔白', '3D · Pearl'), LampFloor, t('落地灯', 'Floor lamp')],
  ] as const
  return (
    <div
      data-tools=""
      style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', fontSize: 'var(--sm)' }}
    >
      {lights.map(([variant, view, icon, name]) => (
        <Stack key={variant} style={{ alignItems: 'center', gap: 4 }}>
          <span>{view}</span>
          <LightSwitch
            variant={variant}
            icon={icon}
            label={name}
            on={power[variant]}
            onChange={(on) => setPower((prev) => ({ ...prev, [variant]: on }))}
          />
          <span className="muted" style={{ fontSize: 'var(--xs)' }}>
            {name} · {power[variant] ? t('开', 'On') : t('关', 'Off')}
          </span>
        </Stack>
      ))}
    </div>
  )
}
