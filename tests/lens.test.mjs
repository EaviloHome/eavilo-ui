import assert from 'node:assert/strict'
import test from 'node:test'
import { glassLens } from '../dist/components/sliderLens.js'

test('lens maps use a readback canvas only once per shape and handle an unavailable context', () => {
  const requests = []
  const sizes = []
  const doc = {
    createElement: () => ({
      getContext(type, options) {
        requests.push([type, options?.willReadFrequently])
        return {
          createImageData(w, h) {
            sizes.push([w, h])
            return { data: new Uint8ClampedArray(w * h * 4) }
          },
          putImageData() {},
        }
      },
      toDataURL: () => 'data:image/png;base64,',
    }),
  }
  const unavailable = { createElement: () => ({ getContext: () => null }) }
  assert.equal(glassLens(unavailable, 28, 18), 'none')
  const slider = glassLens(doc, 28, 18)
  assert.match(slider, /^url\("data:image\/svg/)
  assert.equal(glassLens(doc, 56, 36), slider)
  const segment = glassLens(doc, 100, 40, true)
  assert.match(segment, /^url\("data:image\/png/)
  assert.equal(glassLens(doc, 50, 20, true), segment)
  assert.deepEqual(sizes, [
    [112, 72],
    [320, 128],
  ])
  assert.deepEqual(requests, [
    ['2d', true],
    ['2d', true],
  ])
})
