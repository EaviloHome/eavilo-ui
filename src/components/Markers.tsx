import { useId, type ComponentPropsWithRef, type CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'

type Marker = { icon: LucideIcon; on: boolean; selected?: boolean; label: string }

/** Share the same glass disc in SVG drawings and projected HTML buttons.
 * Local gradient ids also allow multiple diagrams on the same page. */
function MarkerFace({ icon: Glyph, size }: { icon: LucideIcon; size: number }) {
  const id = useId()
  const radius = size / 2
  const glyph = size * 0.56
  return (
    <>
      <defs>
        <linearGradient id={id + '-tint'} x1="15%" y1="0%" x2="78%" y2="100%">
          <stop className="marker-top" />
          <stop offset="0.57" className="marker-middle" />
          <stop offset="1" className="marker-bottom" />
        </linearGradient>
        <linearGradient id={id + '-edge'} x1="18%" y1="0%" x2="83%" y2="100%">
          <stop stopColor="white" stopOpacity=".83" />
          <stop offset=".38" stopColor="white" stopOpacity=".26" />
          <stop offset=".72" stopColor="white" stopOpacity=".16" />
          <stop offset="1" stopColor="white" stopOpacity=".58" />
        </linearGradient>
      </defs>
      <circle r={radius + 3} className="badge-halo" />
      <g className="badge-face">
        <circle
          r={radius - 0.5}
          className="badge-disc"
          fill={`url(#${id}-tint)`}
          stroke={`url(#${id}-edge)`}
        />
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
