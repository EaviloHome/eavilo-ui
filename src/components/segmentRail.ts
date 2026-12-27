// Only the part of the track seen through the glass bends. Keep the lens
// itself round and meet the untouched rail with horizontal tangents.
export function segmentRail(
  width: number,
  height: number,
  x: number,
  glassWidth: number,
  glassHeight: number,
  area: number,
  inset = 0.065,
  plateau = 0.7,
) {
  const cap = height / 2
  const radius = cap - 0.5 // center of the 1px border
  const center = Math.max(cap, Math.min(width - cap, x))
  const lens = glassHeight / 2
  const reach = Math.max(0, glassWidth / 2 - lens) + Math.sqrt(Math.max(0, lens ** 2 - radius ** 2))
  const depth = lens > radius ? height * inset : 0

  // Let the end cap contract too when the lens crosses its tangent point.
  function side(end: number, sign: number) {
    const span = Math.min(reach, Math.max(0, (end - center) * sign))
    const flat = Math.min(span, reach * plateau)
    const start = center + sign * span
    const inner = center + sign * flat
    const handle = (start - inner) * 0.36
    const lift = reach ? depth * (1 - (span - flat) / (reach * (1 - plateau))) : 0
    return { end, start, inner, handle, lift }
  }
  const left = side(cap, -1)
  const right = side(width - cap, 1)
  function edge(from: typeof left, to: typeof right, sign: number) {
    const y = cap - sign * (radius - depth)
    const a = cap - sign * (radius - from.lift)
    const b = cap - sign * (radius - to.lift)
    return (
      `H${from.start}C${from.start - from.handle} ${a} ${from.inner + from.handle} ${y} ${from.inner} ${y}` +
      `H${to.inner}C${to.inner + to.handle} ${y} ${to.start - to.handle} ${b} ${to.start} ${b}` +
      `H${to.end}A${radius} ${radius - to.lift} 0 0 1 ${to.end} ${height - b}`
    )
  }
  const d = `M${cap} ${0.5 + left.lift}${edge(left, right, 1)}${edge(right, left, -1)}Z`
  // Keep the two outer edges fixed, leaving room for the 2px feather.
  // Each band grows inward until the two meet at 100% coverage.
  const span = Math.max(0, reach - 4)
  const band = span * area
  return { d, leftX: center - span, rightX: center + (span - band), band }
}
