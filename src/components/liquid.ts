export const splitDuration = 520
export const mergeDuration = 440

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const smooth = (x: number) => x * x * (3 - 2 * x)

// Cubic Hermite interpolation. Shared tangents keep velocity continuous and
// flatten at each reversal, so only the authored rebounds can overshoot.
function track(...keys: [number, number][]) {
  const slopes = keys.map(([time, value], i) => {
    if (!i || i === keys.length - 1) return 0
    const [left, before] = keys[i - 1]
    const [right, after] = keys[i + 1]
    const a = (value - before) / (time - left)
    const b = (after - value) / (right - time)
    return a * b > 0 ? (2 * a * b) / (a + b) : 0
  })
  return (ms: number) => {
    if (ms <= keys[0][0]) return keys[0][1]
    for (let i = 1; i < keys.length; i++) {
      const [end, to] = keys[i]
      if (ms > end) continue
      const [start, from] = keys[i - 1]
      const span = end - start
      const t = (ms - start) / span
      return (
        from + (to - from) * smooth(t) + span * t * (1 - t) * ((1 - t) * slopes[i - 1] - t * slopes[i])
      )
    }
    return keys[keys.length - 1][1]
  }
}

// Reference distance in px, width multiplier and main cap offset in px.
// Each phase starts on its own clock. The open state can last indefinitely.
const split = {
  travel: track(
    [0, 0],
    [50, 6],
    [115, 26],
    [180, 50],
    [210, 59],
    [282, 78],
    [401, 70.6],
    [splitDuration, 72],
  ),
  stretch: track(
    [0, 1],
    [130, 1.05],
    [204, 1.12],
    [254, 0.9],
    [310, 1.07],
    [405, 0.98],
    [splitDuration, 1],
  ),
  pulse: track([0, 0], [125, -1], [198, 2.2], [245, -2.8], [320, 1.1], [447, 0]),
}
const merge = {
  travel: track([0, 72], [48, 75], [110, 60], [190, 30], [270, 0]),
  stretch: track([0, 1], [40, 0.94], [130, 1.11], [270, 1]),
  pulse: track([30, 0], [130, 1], [250, 3], [290, -3], [365, 1.35], [mergeDuration, 0]),
}

function neck(
  step: number,
  x: number,
  cap: number,
  radius: number,
  rx: number,
  ry: number,
  join: number,
) {
  if (step <= join || step >= 70) return ''
  const u = clamp((step - join) / (64 - join))
  const snap = smooth(clamp((step - 64) / 6))
  const angle = (Math.PI / 2 - 1.02 * u ** 1.4) * (1 - snap)
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const x1 = cap * c,
    y1 = radius * s
  const x2 = x - rx * c,
    y2 = ry * s
  if (x2 <= x1) return ''

  // Draw tangent to both ellipses. At pinch-off the waist reaches zero,
  // then the tips retreat independently toward their own surfaces.
  const center = (x1 + x2) / 2
  const y = (1 - u ** 3.3) * Math.min(y1, y2)
  const left = center + (cap - center) * snap
  const right = center + (x - rx - center) * snap
  const h1 = Math.min((left - x1) * 0.48, ((y1 - y) * 0.9 * cap * s) / (radius * c + 0.0001))
  const h2 = Math.min((x2 - right) * 0.48, ((y2 - y) * 0.9 * rx * s) / (ry * c + 0.0001))
  const a = x1 + h1,
    b = y1 - (h1 * radius * c) / (cap * s + 0.0001)
  const e = x2 - h2,
    f = y2 - (h2 * ry * c) / (rx * s + 0.0001)
  const l = left - (left - x1) * 0.35,
    r = right + (x2 - right) * 0.35
  if (step > 64) {
    if (cap >= x - rx) return ''
    return (
      `M${x1} ${-y1} C${a} ${-b} ${l} 0 ${left} 0 C${l} 0 ${a} ${b} ${x1} ${y1} Z` +
      `M${x2} ${-y2} C${e} ${-f} ${r} 0 ${right} 0 C${r} 0 ${e} ${f} ${x2} ${y2} Z`
    )
  }
  return (
    `M${x1} ${-y1} C${a} ${-b} ${l} ${-y} ${center} ${-y} C${r} ${-y} ${e} ${-f} ${x2} ${-y2}` +
    `L${x2} ${y2} C${e} ${f} ${r} ${y} ${center} ${y} C${l} ${y} ${a} ${b} ${x1} ${y1} Z`
  )
}

/** All coordinates are relative to the center of the main button's end cap. */
export function liquidFrame(
  opening: boolean,
  ms: number,
  radius: number,
  distance: number,
  dropRadius: number,
) {
  const motion = opening ? split : merge
  const step = motion.travel(ms)
  const ratio = motion.stretch(ms)
  const pulse = motion.pulse(ms) * Math.min(1, radius / 3)
  const x = (distance * step) / 72
  const seed = 0.57 * Math.min(radius, dropRadius)
  const size = seed + (dropRadius - seed) * smooth(clamp(step / 69))
  const rx = size * ratio
  const ry = size / ratio
  // Keep the seed inside small caps, including during the final recoil.
  const fit = Math.min(1, (radius + Math.min(0, pulse)) / Math.max(rx, ry, 0.0001))
  const scale = fit + (1 - fit) * smooth(clamp(step / 12))
  const join = 6 * clamp((72 * (radius - 3)) / (16 * Math.max(distance, 0.0001)))
  return {
    x,
    rx: rx * scale,
    ry: ry * scale,
    pulse,
    bridge: neck(step, x, radius + pulse, radius, rx * scale, ry * scale, join),
    icon: smooth(clamp((step - 36) / 27)),
  }
}
