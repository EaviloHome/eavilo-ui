const lenses = new Map<string, string>()

// Use the same edge settings for refracted glyphs and the bent track.
export const segmentSmoothing = { blur: 0.63, area: 0.55 }

// The radial-v1 map stores horizontal and vertical displacement around 0.5.
// Fade in smoothing only where strokes stretch near the rim.
const smoothStart = 0.42 * (1 - segmentSmoothing.area) ** 2
const edgeWeights = Array.from({ length: 33 }, (_, i) => {
  const displacement = Math.abs(i - 16) / 32
  return Math.min(1, Math.max(0, (displacement - smoothStart) / 0.105)).toFixed(3)
}).join(' ')

// Wide-gamut compositing can mix RGB channels. Keep glyph coverage in alpha:
// a half-opaque map over black glyphs leaves A outside and (1 + A) / 2 inside.
// The arithmetic composite recovers A as alpha + mask * (alpha - 1).
// Flattening a separate copy over black recovers the map alone at half strength.
export function segmentInk(group: HTMLElement, height: number) {
  const style = group.ownerDocument.defaultView!.getComputedStyle(group)
  const neutral = style.getPropertyValue('--text2')
  const selected = style.getPropertyValue('--selection-content')
  const key = ['ink', neutral, selected, height].join(':')
  const cached = lenses.get(key)
  if (cached) return cached

  // Resolve the theme once, never sample the page or the pointer path.
  const canvas = group.ownerDocument.createElement('canvas')
  canvas.width = 2
  canvas.height = 1
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = neutral
  ctx.fillRect(0, 0, 1, 1)
  ctx.fillStyle = selected
  ctx.fillRect(1, 0, 1, 1)
  const rgba = ctx.getImageData(0, 0, 2, 1).data
  const rows = (offset: number) => [0, 1, 2].map((i) => '0 0 0 0 ' + rgba[offset + i] / 255).join(' ')

  // Average two samples 14% apart. Blend the softened edge into the sharp
  // center before applying a single ink color, so no color channels split.
  const scale = height * 0.99
  const halfSpread = 0.14 / 2
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">
    <filter id="ink" x="-40%" y="-55%" width="180%" height="210%" color-interpolation-filters="sRGB">
      <feFlood flood-color="black" result="black"/>
      <feComposite in="SourceGraphic" in2="black" operator="over" result="flattened"/>
      <feColorMatrix in="flattened" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 5 0 0 0" result="mask"/>
      <feColorMatrix in="flattened" values="2 0 0 0 0  0 0 0 0 0  0 0 2 0 0  0 0 0 0 1" result="map"/>
      <feComposite in="SourceAlpha" in2="mask" operator="arithmetic" k1="1" k2="1" k3="-1" result="coverage"/>
      <feColorMatrix in="coverage" values="${rows(0)} 0 0 0 1 0" result="ink"/>
      <feComposite in="ink" in2="mask" operator="out" result="outside"/>
      <feDisplacementMap in="ink" in2="map" scale="${scale * (1 - halfSpread)}" xChannelSelector="R" yChannelSelector="B" result="near"/>
      <feDisplacementMap in="ink" in2="map" scale="${scale * (1 + halfSpread)}" xChannelSelector="R" yChannelSelector="B" result="far"/>
      <feComposite in="near" in2="far" operator="arithmetic" k2=".5" k3=".5"/>
      <feComposite in2="mask" operator="in" result="refracted"/>
      <feGaussianBlur stdDeviation="${segmentSmoothing.blur}" result="smoothed"/>
      <feComponentTransfer in="map">
        <feFuncR type="table" tableValues="${edgeWeights}"/>
        <feFuncB type="table" tableValues="${edgeWeights}"/>
      </feComponentTransfer>
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 1 0 0" result="edge"/>
      <feComposite in="smoothed" in2="edge" operator="in" result="soft"/>
      <feComposite in="refracted" in2="edge" operator="out"/>
      <feComposite in2="soft" operator="arithmetic" k2="1" k3="1"/>
      <feColorMatrix values="${rows(4)} 0 0 0 1 0"/>
      <feComposite in2="mask" operator="in"/>
      <feComposite in2="outside" operator="over"/>
    </filter>
  </svg>`
  const filter = `url("data:image/svg+xml,${encodeURIComponent(svg)}#ink")`
  lenses.set(key, filter)
  return filter
}

// Cache by aspect ratio so different-sized segments and round switches share
// the same optical field. Never capture the page or redraw it during a drag.
export function glassLens(doc: Document, w: number, h: number, segment = false) {
  const height = segment ? 128 : 72
  const width = Math.max(height, Math.min(6 * height, Math.round((height * w) / h / 8) * 8))
  const key = width + (segment ? '-segment' : '')
  const cached = lenses.get(key)
  if (cached) return cached
  const canvas = doc.createElement('canvas')
  canvas.width = width
  canvas.height = height
  // This canvas only stages CPU pixels for synchronous PNG readback.
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return 'none'
  const field = context.createImageData(width, height)
  const radius = height / 2
  const flat = width / 2 - radius
  const horizontal = (78 * 112) / width
  for (let row = 0; row < height; row++) {
    const y = (row + 0.5 - radius) / radius
    for (let col = 0; col < width; col++) {
      const dx = col + 0.5 - width / 2
      const x = (Math.sign(dx) * Math.max(0, Math.abs(dx) - flat)) / radius
      const distance = Math.min(1, x * x + y * y)
      const offset = 4 * (row * width + col)
      if (segment) {
        // The direction vector contributes one power of r, so multiplying
        // by r² gives cubic displacement. Ease the return over the last 1%.
        const rim = Math.max(0, (Math.sqrt(distance) - 0.99) / 0.01)
        const eased = rim ** 2 * (1 + 2 * (1 - rim) * 0.3)
        const bend = 104 * distance * (1 - 0.16 * eased)
        field.data[offset] = 127.5 - x * bend
        // Neutral gray at the center also matches the undistorted tap map.
        field.data[offset + 1] = 128
        field.data[offset + 2] = 127.5 - y * bend * 1.11
      } else {
        const bend = distance ** 4
        field.data[offset] = 127.5 - horizontal * x * bend
        field.data[offset + 1] = 127.5 - 112 * y * bend
      }
      field.data[offset + 3] = 255
    }
  }
  context.putImageData(field, 0, 0)
  const image = canvas.toDataURL()
  if (segment) {
    const map = `url("${image}")`
    lenses.set(key, map)
    return map
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">
    <filter id="lens" color-interpolation-filters="sRGB" primitiveUnits="objectBoundingBox"
      x="0" y="0" width="100%" height="100%">
      <feImage href="${image}" width="1" height="1" x="0" y="0"
        preserveAspectRatio="none" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" scale="0.43"/>
    </filter>
  </svg>`
  const lens = `url("data:image/svg+xml,${encodeURIComponent(svg)}#lens")`
  lenses.set(key, lens)
  return lens
}
