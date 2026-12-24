let lens: string | undefined

// Native range thumbs live in a browser shadow tree. Give the filter its own
// displacement map so it can sample the actual rail, even over a moving gradient.
export function sliderLens(doc: Document) {
  if (lens) return lens
  const canvas = doc.createElement('canvas')
  // Four samples per CSS pixel of the unscaled 28 × 18 capsule. Only the
  // optical field is drawn here, never the page or the contents of the slider.
  const width = (canvas.width = 112)
  const height = (canvas.height = 72)
  const context = canvas.getContext('2d')
  if (!context) return 'none'
  const field = context.createImageData(width, height)
  const radius = height / 2
  const flat = width / 2 - radius
  for (let row = 0; row < height; row++) {
    const y = (row + 0.5 - radius) / radius
    for (let col = 0; col < width; col++) {
      const dx = col + 0.5 - width / 2
      const x = (Math.sign(dx) * Math.max(0, Math.abs(dx) - flat)) / radius
      // Pull the sample toward the spine only near the rim. Leave the
      // center undistorted so the chosen hue and fill boundary stay legible.
      const bend = Math.min(1, x * x + y * y) ** 4
      const offset = 4 * (row * width + col)
      field.data[offset] = 127.5 - 78 * x * bend
      field.data[offset + 1] = 127.5 - 112 * y * bend
      field.data[offset + 3] = 255
    }
  }
  context.putImageData(field, 0, 0)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">
    <filter id="lens" color-interpolation-filters="sRGB" primitiveUnits="objectBoundingBox"
      x="0" y="0" width="100%" height="100%">
      <feImage href="${canvas.toDataURL()}" width="1" height="1" x="0" y="0"
        preserveAspectRatio="none" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" scale=".43"/>
    </filter>
  </svg>`
  lens = `url("data:image/svg+xml,${encodeURIComponent(svg)}#lens")`
  return lens
}
