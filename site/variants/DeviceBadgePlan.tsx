import { useState } from 'react'
import { AirVent, Blinds, LampCeiling, LampDesk } from 'lucide-react'
import { DeviceBadge, PowerRow, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [selected, select] = useState(0)
  const [power, set] = useState([true, false, false, true])
  const devices = [
    { icon: LampCeiling, label: t('客厅吊灯', 'Living room light'), x: 154, y: 115 },
    { icon: Blinds, label: t('客厅窗帘', 'Curtains'), x: 97, y: 222 },
    { icon: AirVent, label: t('卧室空调', 'Bedroom AC'), x: 379, y: 61 },
    { icon: LampDesk, label: t('床头灯', 'Bedside lamp'), x: 427, y: 202 },
  ]
  const current = devices[selected]
  return (
    <div style={{ width: '100%', display: 'grid', justifyItems: 'center', gap: 20 }}>
      <svg
        viewBox="0 0 480 266"
        width="100%"
        style={{ maxWidth: 510 }}
        role="group"
        aria-label={t('住宅平面图', 'Floor plan')}
      >
        <g aria-hidden fill="#303237" stroke="#65676c" strokeWidth={1.2}>
          <path d="M9 9H471V257H9Z" fill="#222429" />
          <rect x={60} y={42} width={177} height={141} rx={8} fill="#2a2c31" />
          <rect x={24} y={52} width={59} height={127} rx={9} />
          <path d="M36 52V179M36 94H83M36 136H83" fill="none" />
          <rect x={122} y={94} width={66} height={42} rx={20} fill="#3b3938" />
          <rect x={258} y={44} width={14} height={142} rx={3} />
          <rect x={308} y={25} width={34} height={94} rx={2} />
          <rect x={349} y={90} width={109} height={88} rx={5} />
          <path d="M419 90V178M427 90V178" />
          <rect x={432} y={96} width={20} height={34} rx={5} />
          <rect x={432} y={138} width={20} height={34} rx={5} />
          <rect x={413} y={187} width={29} height={29} rx={4} />
          <path d="M289 181H344A55 55 0 0 1 289 236M193 256V198A58 58 0 0 1 251 256" fill="none" />
          <path
            d="M193 257H9V9H471V257H251M289 9V181M289 236V257"
            fill="none"
            stroke="#d8d7d6"
            strokeWidth={7}
          />
          <path d="M43 257H151M333 9H426" stroke="#7a8995" strokeWidth={7} />
          <path d="M43 257H151M333 9H426" stroke="#181b20" strokeWidth={3} />
        </g>
        {devices.map(({ icon, label, x, y }, i) => (
          <DeviceBadge
            key={i}
            appearance="solid"
            label={label}
            icon={icon}
            on={power[i]}
            selected={selected === i}
            size={40}
            transform={`translate(${x} ${y})`}
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={selected === i}
            style={{ cursor: 'pointer' }}
            onClick={() => select(i)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                select(i)
              }
            }}
          />
        ))}
      </svg>
      <Surface style={{ padding: 12, width: '100%', maxWidth: 300 }}>
        <PowerRow
          icon={current.icon}
          label={current.label}
          checked={power[selected]}
          value={power[selected] ? t('开启', 'On') : t('关闭', 'Off')}
          onChange={(on) => set((values) => values.map((v, i) => (i === selected ? on : v)))}
        />
      </Surface>
    </div>
  )
}
