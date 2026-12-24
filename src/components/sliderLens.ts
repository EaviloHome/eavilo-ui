const lenses = new Map<string, string>()

// Cache by aspect ratio so different-sized segments and round switches share
// the same optical field. Never capture the page or redraw it during a drag.
export function glassLens(doc: Document, w: number, h: number, disperse = false) {
  const height = 72
  const width = Math.max(height, Math.min(432, Math.round((height * w) / h / 8) * 8))
  const key = width + (disperse ? '-rgb' : '')
  const cached = lenses.get(key)
  if (cached) return cached
  const canvas = doc.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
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
      // Pull the sample toward the spine only near the rim. Leave the
      // center undistorted so the chosen hue and fill boundary stay legible.
      const bend = Math.min(1, x * x + y * y) ** 4
      const offset = 4 * (row * width + col)
      field.data[offset] = 127.5 - horizontal * x * bend
      field.data[offset + 1] = 127.5 - 112 * y * bend
      field.data[offset + 3] = 255
    }
  }
  context.putImageData(field, 0, 0)
  // For labels beneath glass, split only the refracted rim into a subtle
  // spectrum. Flat regions sample the same point in all three channels.
  const sample = (scale: number) =>
    `<feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" scale="${scale}"/>`
  const filter = disperse
    ? `
    ${sample(0.39)}<feColorMatrix values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
    ${sample(0.43)}<feColorMatrix values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
    ${sample(0.47)}<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
    <feBlend in="r" in2="g" mode="screen"/>
    <feBlend in2="b" mode="screen"/>`
    : sample(0.43)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">
    <filter id="lens" color-interpolation-filters="sRGB" primitiveUnits="objectBoundingBox"
      x="0" y="0" width="100%" height="100%">
      <feImage href="${canvas.toDataURL()}" width="1" height="1" x="0" y="0"
        preserveAspectRatio="none" result="map"/>
      ${filter}
    </filter>
  </svg>`
  const lens = `url("data:image/svg+xml,${encodeURIComponent(svg)}#lens")`
  lenses.set(key, lens)
  return lens
}
