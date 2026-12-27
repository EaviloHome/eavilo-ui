import assert from 'node:assert/strict'
import { test } from 'node:test'
import { liquidFrame, mergeDuration, splitDuration } from '../dist/components/liquid.js'
import { segmentRail } from '../dist/components/segmentRail.js'

const pose = (opening, ms) => liquidFrame(opening, ms, 22, 72, 22)
const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-8, `${value} ≠ ${expected}`)

test('Rail smoothing grows from the two ends of the bend toward the center', () => {
  const preview = 42 + 78 * 1.783
  for (const center of [42, 159, preview, 276]) {
    const rail = (area) => segmentRail(318, 42, center, 89, 47, area)
    const start = rail(0)
    assert.equal(start.band, 0)
    let gap = start.rightX - start.leftX
    for (const area of [0.15, 0.55, 0.8, 1]) {
      const { d, leftX, rightX, band } = rail(area)
      assert.equal(d, start.d)
      near(leftX, start.leftX)
      near(rightX + band, start.rightX)
      near(center - (leftX + band), rightX - center)
      assert.ok(rightX - (leftX + band) < gap)
      gap = rightX - (leftX + band)
    }
    near(gap, 0)
  }
})

test('Liquid split and merge meet exactly at both resting poses without a timed hold', () => {
  assert.equal(splitDuration, 520)
  assert.equal(mergeDuration, 440)
  const closed = pose(true, 0)
  const open = pose(false, 0)
  assert.deepEqual(open, { x: 72, rx: 22, ry: 22, pulse: 0, bridge: '', icon: 1 })
  assert.deepEqual(closed, { x: 0, rx: 12.54, ry: 12.54, pulse: 0, bridge: '', icon: 0 })
  assert.deepEqual(pose(true, splitDuration), open)
  assert.deepEqual(pose(false, mergeDuration), closed)
  assert.deepEqual(pose(true, 5000), open)
  assert.deepEqual(pose(false, 5000), closed)
})

test('The approved split forms one neck, then two retracting tips before overshooting', () => {
  const frame = pose(true, 200)
  near(frame.x, 56.15435139573071)
  near(frame.rx, 23.664938596014903)
  near(frame.ry, 18.881712332905074)
  near(frame.pulse, 2.1736089305837822)
  near(frame.icon, 0.8397459060096636)
  assert.equal(frame.bridge.match(/M/g)?.length, 1)
  const numbers = frame.bridge.match(/-?[\d.]+/g).map(Number)
  near(numbers[6], 28.26523651082244)
  near(numbers[7], -4.842986229003468)
  assert.equal(pose(true, 235).bridge.match(/M/g)?.length, 2)
  assert.equal(pose(true, 255).bridge, '')
  assert.equal(pose(true, 282).x, 78)
  assert.equal(pose(true, 401).x, 70.6)
})

test('Merge anticipates the pull, hides the icon and lets the main button settle last', () => {
  assert.equal(pose(false, 48).x, 75)
  const joined = pose(false, 160)
  near(joined.x, 41.818704044117645)
  near(joined.icon, 0.11931266804693626)
  assert.equal(joined.bridge.match(/M/g)?.length, 1)
  assert.equal(pose(false, 270).x, 0)
  assert.equal(pose(false, 290).icon, 0)
  assert.equal(pose(false, 290).pulse, -3)
  near(pose(false, 365).pulse, 1.35)
})

test('Liquid geometry fits real cap and drop sizes, including a longer gap and unequal radii', () => {
  for (const [radius, distance, dropRadius] of [
    [18, 46, 18],
    [15, 39, 16],
    [16, 94, 14],
    [16, 70, 32],
  ]) {
    const render = (open, t) => liquidFrame(open, t, radius, distance, dropRadius)
    assert.deepEqual(render(true, splitDuration), {
      x: distance,
      rx: dropRadius,
      ry: dropRadius,
      pulse: 0,
      bridge: '',
      icon: 1,
    })
    near(render(true, 282).x, (distance * 78) / 72)
    for (const opening of [true, false]) {
      for (let ms = 0; ms <= (opening ? splitDuration : mergeDuration); ms += 2) {
        const { x, rx, ry, icon, pulse, bridge } = render(opening, ms)
        assert.ok([x, rx, ry, icon, pulse].every(Number.isFinite))
        assert.ok(rx > 0 && ry > 0 && icon >= 0 && icon <= 1)
        assert.doesNotMatch(bridge, /NaN|Infinity|undefined/)
        if (x === 0) assert.ok(rx <= radius + pulse && ry <= radius)
      }
    }
  }
})
