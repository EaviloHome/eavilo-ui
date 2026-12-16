import type { ComponentPropsWithRef, CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'

type Marker = { icon: LucideIcon; on: boolean; selected?: boolean; label: string }

/** Share the same flat symbol in SVG drawings and projected HTML buttons. */
function MarkerFace({ icon: Glyph, size }: { icon: LucideIcon; size: number }) {
  const radius = size / 2
  const glyph = size * 0.56
  return (
    <>
      {/* Preserve the drawing's pointer target without painting a rim. */}
      <circle r={radius + 3} fill="transparent" stroke="none" />
      <g className="badge-face">
        <circle r={radius} className="badge-disc" stroke="none" />
        {size < 17 ? (
          <circle r={2.4} fill="currentColor" />
        ) : (
          <Glyph size={glyph} x={-glyph / 2} y={-glyph / 2} pointerEvents="none" aria-hidden />
        )}
      </g>
    </>
  )
}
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
        <svg className="pin-face" viewBox="-15 -15 30 30" aria-hidden>
          <MarkerFace icon={Glyph} size={30} />
        </svg>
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
      <MarkerFace icon={Icon} size={size} />
    </g>
  )
}
