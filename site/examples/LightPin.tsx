import { useState } from 'react'
import { LampDesk, LampFloor } from 'lucide-react'
import { LightPin, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [selected, select] = useState<'plan' | 'room' | null>(null)
  const [power, setPower] = useState({ plan: true, room: false })
  const lights = [
    ['plan', t('2D · 实色', '2D · Solid'), LampDesk, t('台灯', 'Desk lamp')],
    ['room', t('3D · 柔白', '3D · Pearl'), LampFloor, t('落地灯', 'Floor lamp')],
  ] as const
  return (
    <Stack style={{ textAlign: 'center', fontSize: 'var(--sm)' }}>
      <div data-tools="" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }}>
        {lights.map(([variant, view, icon, name]) => {
          const active = selected === variant
          const on = power[variant]
          const label = name + ' · ' + (on ? t('开', 'On') : t('关', 'Off'))
          return (
            <Stack key={variant} style={{ alignItems: 'center', gap: 6 }}>
              <span>{view}</span>
              <LightPin
                variant={variant}
                icon={icon}
                label={label}
                selected={active}
                on={on}
                onSelect={() => select(variant)}
                onChange={(next) => setPower((prev) => ({ ...prev, [variant]: next }))}
              />
              <span className="muted" style={{ fontSize: 'var(--xs)' }}>
                {label}
              </span>
            </Stack>
          )
        })}
      </div>
    </Stack>
  )
}
