import type { ComponentPropsWithRef, CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'

type Marker = { icon: LucideIcon; on: boolean; selected?: boolean; label: string }
export function DevicePin({
  deviceId,
  icon: Glyph,
  label,
  on,
  selected,
  compact,
  onClick,
  disabled,
  style,
}: Marker & {
  deviceId: string
  compact?: boolean
  onClick: NonNullable<ComponentPropsWithRef<'button'>['onClick']>
  disabled?: boolean
  style?: CSSProperties
}) {
  return (
    <button
      type="button"
      data-pin={deviceId}
      className={'pin' + (compact ? ' compact' : '') + (on ? ' on' : '') + (selected ? ' picked' : '')}
      data-tip={compact && selected ? undefined : label}
      aria-label={label}
      aria-current={selected || undefined}
      disabled={disabled}
      style={style}
      onClick={onClick}
    >
      {compact ? (
        <span className="pin-label" aria-hidden>
          <Glyph size={15} />
          <span className="ellipsis">{label}</span>
        </span>
      ) : (
        <Glyph size={15} />
      )}
    </button>
  )
}
export function DeviceBadge({
  icon: Icon,
  label,
  on,
  selected,
  size,
  className,
  ...group
}: Marker & { size: number } & Omit<ComponentPropsWithRef<'g'>, 'on' | 'children'>) {
  return (
    <g
      className={
        'plan-device ' +
        (on ? 'on' : '') +
        (selected ? ' chosen' : '') +
        (className ? ' ' + className : '')
      }
      {...group}
    >
      <title>{label}</title>
      <circle r={size / 2 + 3} className="badge-halo" fill="transparent" />
      <circle r={size / 2} className="badge-disc" />
      {size < 17 ? (
        <circle r={2.4} fill="currentColor" />
      ) : (
        <Icon
          size={size * 0.61}
          x={-size * 0.305}
          y={-size * 0.305}
          absoluteStrokeWidth
          strokeWidth={on ? 1.7 : 1.5}
          pointerEvents="none"
        />
      )}
    </g>
  )
}
