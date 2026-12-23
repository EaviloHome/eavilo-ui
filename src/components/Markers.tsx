import { memo, type ComponentPropsWithRef, type CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'
import { PinDisc } from './PinDisc.js'

type Marker = { icon: LucideIcon; on: boolean; selected?: boolean; label: string }

/** Share the same flat symbol in SVG drawings and projected HTML buttons. */
const MarkerFace = memo(function MarkerFace({
  icon: Glyph,
  size,
  solid,
}: {
  icon: LucideIcon
  size: number
  solid?: boolean
}) {
  const radius = size / 2
  const glyph = size * (solid ? 21 / 32 : 0.56)
  return (
    <>
      {/* Preserve the drawing's pointer target without painting a rim. */}
      <circle r={radius + 3} fill="transparent" stroke="none" />
      <g className="badge-face">
        {solid && <circle className="badge-gap" r={radius + (2.3 * size) / 32} />}
        <circle r={radius} className="badge-disc" stroke="none" />
        {size < 17 ? (
          <circle r={2.4} fill="currentColor" />
        ) : (
          <Glyph size={glyph} x={-glyph / 2} y={-glyph / 2} pointerEvents="none" aria-hidden />
        )}
      </g>
    </>
  )
})

export function DevicePin({
  deviceId,
  icon: Glyph,
  label,
  on,
  selected,
  compact,
  appearance,
  onClick,
  disabled,
  style,
}: Marker & {
  deviceId: string
  compact?: boolean
  appearance?: 'default' | 'pearl'
  onClick: NonNullable<ComponentPropsWithRef<'button'>['onClick']>
  disabled?: boolean
  style?: CSSProperties
}) {
  const pearl = appearance === 'pearl' && !compact
  return (
    <button
      type="button"
      data-pin={deviceId}
      data-variant={pearl ? 'room' : undefined}
      className={['pin', pearl && 'canvas-pin', compact && 'compact', on && 'on', selected && 'picked']
        .filter(Boolean)
        .join(' ')}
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
      ) : pearl ? (
        <span className="face" aria-hidden="true" data-lit={on} data-picked={!!selected}>
          <PinDisc icon={Glyph} />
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
  appearance,
  className,
  ...group
}: Marker & { size: number; appearance?: 'default' | 'solid' } & Omit<
    ComponentPropsWithRef<'g'>,
    'on' | 'children'
  >) {
  const solid = appearance === 'solid'
  return (
    <g
      data-variant={solid ? 'plan' : undefined}
      className={
        'plan-device ' +
        (on ? 'on' : '') +
        (selected ? ' chosen' : '') +
        (className ? ' ' + className : '')
      }
      {...group}
    >
      <title>{label}</title>
      <MarkerFace icon={Icon} size={size} solid={solid} />
    </g>
  )
}
