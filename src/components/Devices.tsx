import {
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
  type MouseEventHandler,
  type ReactNode,
} from 'react'
import { Check, ChevronRight, Minus, Plus, type LucideIcon } from 'lucide-react'
import { Icon, Toggle } from './Actions.js'
import { useLocale } from '../locale.js'

export function DeviceGroup({ className, ...props }: ComponentPropsWithRef<'fieldset'>) {
  return <fieldset className={'device-controls' + (className ? ' ' + className : '')} {...props} />
}
export function PowerRow({
  icon: IconGlyph,
  label,
  value,
  checked,
  onChange,
  disabled,
}: {
  icon: LucideIcon
  label: string
  value: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}) {
  return (
    <div className="control-power">
      <span className={checked ? 'enabled' : ''}>
        <IconGlyph size={20} />
      </span>
      <span>
        {label}
        <small>{value}</small>
      </span>
      <Toggle label={label} checked={checked} onChange={onChange} disabled={disabled} />
    </div>
  )
}
export function RangeField({
  label,
  value,
  children,
}: {
  label: string
  value: ReactNode
  children: ReactNode
}) {
  return (
    <div className="range" role="group" aria-label={label}>
      <span>
        {label}
        <output className="numeric">{value}</output>
      </span>
      {children}
    </div>
  )
}
export function Thermostat({
  value,
  onChange,
  step = 1,
  min = 16,
  max = 30,
  disabled = false,
}: {
  value: number
  onChange: (value: number) => void
  step?: number
  min?: number
  max?: number
  disabled?: boolean
}) {
  const { t } = useLocale()
  const readout = useRef<HTMLElement>(null)
  const previous = useRef(value)
  useLayoutEffect(() => {
    const direction = Math.sign(value - previous.current)
    previous.current = value
    if (!direction || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounce = readout.current?.animate(
      [
        { transform: `translateY(${direction * 3}px) scale(.91)` },
        { transform: `translateY(${-direction * 4}px) scale(1.12)`, offset: 0.34 },
        { transform: `translateY(${direction}px) scale(.98)`, offset: 0.7 },
        { transform: 'none' },
      ],
      { duration: 355, easing: 'cubic-bezier(.25, .55, .38, 1)' },
    )
    return () => bounce?.cancel()
  }, [value])
  return (
    <span className="thermostat">
      <Icon
        label={t('降温', 'Decrease temperature')}
        icon={Minus}
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - step))}
      />
      <strong className="numeric" ref={readout} aria-live="polite" aria-atomic="true">
        {value}°
      </strong>
      <Icon
        icon={Plus}
        label={t('升温', 'Increase temperature')}
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + step))}
      />
    </span>
  )
}

const tones = [
  ['#ffb767', '烛光', 'Amber'],
  ['#ffdfac', '暖白', 'Warm'],
  ['#ffefcc', '自然光', 'Neutral'],
  ['#e3f1ff', '冷白', 'Cool'],
  ['#9ac6ff', '天蓝', 'Sky'],
  ['#eba7c5', '玫瑰', 'Rose'],
]

export function TonePicker({
  value,
  onChange,
  disabled,
}: {
  value: string
  onChange: (color: string) => void
  disabled?: boolean
}) {
  const { zh, t } = useLocale()
  return (
    <div className="tones" role="group" aria-label={t('灯光颜色', 'Light color')}>
      {tones.map(([c, z, e]) => (
        <button
          key={c}
          type="button"
          style={{ backgroundColor: c }}
          aria-label={zh ? z : e}
          data-tip={zh ? z : e}
          aria-pressed={value === c}
          disabled={disabled}
          onClick={() => onChange(c)}
        >
          {value === c && <Check size={15} />}
        </button>
      ))}
    </div>
  )
}
export function SceneButton({
  icon: Glyph,
  label,
  active,
  disabled,
  onClick,
}: {
  icon: LucideIcon
  label: string
  active?: boolean
  disabled?: boolean
  onClick: MouseEventHandler<HTMLButtonElement>
}) {
  return (
    <button
      type="button"
      className={'scene-action mist ' + (active ? 'activated' : '')}
      disabled={disabled}
      onClick={onClick}
    >
      {active ? <Check size={19} /> : <Glyph size={19} />}
      <span className="ellipsis">{label}</span>
    </button>
  )
}
export function DeviceRow({
  deviceId,
  icon: Glyph,
  label,
  location: where,
  value,
  checked,
  onChange,
  onInspect,
  disabled,
}: {
  deviceId: string
  icon: LucideIcon
  label: string
  location: string
  value: string
  checked: boolean
  onChange: (checked: boolean) => void
  onInspect: MouseEventHandler<HTMLButtonElement>
  disabled?: boolean
}) {
  return (
    <div className={'device-row card ' + (checked ? 'active' : '')}>
      <button type="button" data-device={deviceId} className="device-item static" onClick={onInspect}>
        <span className="live-ic mist">
          <Glyph size={20} />
        </span>
        <span className="device-name">
          <strong className="ellipsis">{label}</strong>
          <span className="ellipsis">
            {where} · {value}
          </span>
        </span>
        <ChevronRight size={14} />
      </button>
      <Toggle label={where + ' · ' + label} checked={checked} onChange={onChange} disabled={disabled} />
    </div>
  )
}
