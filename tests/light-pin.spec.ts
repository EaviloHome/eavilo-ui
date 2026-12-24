import { expect, test, type Locator } from '@playwright/test'

const demo = '[data-demo="light-pin"]'

async function expectShape(part: Locator, width: number, height: number, offset = 0) {
  const shape = await part.evaluate(async (el) => {
    const face = el.closest<HTMLElement>('.face')!
    await Promise.allSettled(
      face.getAnimations({ subtree: true }).map((animation) => animation.finished),
    )
    // Remove only the canvas scale, preserving the pressed lens's own zoom.
    const anchor = face.getBoundingClientRect()
    const scale = anchor.width / face.offsetWidth
    const rect = el.getBoundingClientRect()
    return {
      width: rect.width / scale,
      height: rect.height / scale,
      offset: (rect.x + rect.width / 2 - anchor.x - anchor.width / 2) / scale,
      y: (rect.y + rect.height / 2 - anchor.y - anchor.height / 2) / scale,
    }
  })
  expect(shape.width).toBeCloseTo(width, 1)
  expect(shape.height).toBeCloseTo(height, 1)
  expect(shape.offset).toBeCloseTo(offset, 1)
  expect(shape.y).toBeCloseTo(0, 1)
}

function expectThumb(part: Locator, side: number, zoom = 1) {
  // Both end caps share the same center, even when the lens grows.
  const railCap = (64 - 32) / 2
  const thumbCap = ((40 - 26) / 2) * zoom
  return expectShape(part, 40 * zoom, 26 * zoom, side * (railCap - thumbCap))
}

test('A light opens in place before it can switch, with separate power and selection', async ({
  page,
}) => {
  await page.goto('/?lang=en#/composite/devices')
  await page.locator('.doc-card-caption[href="#/components/light-pin"]').click()
  const panel = page.locator(demo)
  const plan = panel.getByRole('button', { name: /^Desk lamp/ })
  const room = panel.getByRole('button', { name: /^Floor lamp/ })
  await expect(plan).toHaveAccessibleName('Desk lamp · On')
  await expect(plan).toHaveAttribute('aria-expanded', 'false')
  await plan.hover()
  const initial = await plan.boundingBox()
  expect(initial).toMatchObject({ width: 44, height: 44 })
  await plan.click()
  await expect(plan).toHaveAttribute('aria-expanded', 'true')
  await expect(plan).toHaveAttribute('aria-pressed', 'true')
  await expect(plan).toHaveAttribute('data-tip', 'Desk lamp · On')
  expect(await plan.boundingBox()).toEqual(initial)
  await plan.click()
  await expect(plan).toHaveAccessibleName('Desk lamp · Off')
  await room.press('Enter')
  await expect(plan).toHaveAttribute('aria-expanded', 'false')
  await expectShape(plan.locator('.coin-material'), 32, 32)
  await expect(room).toHaveAttribute('aria-pressed', 'false')
  await room.press('Space')
  await expect(room).toHaveAttribute('aria-pressed', 'true')
  await room.press('ArrowLeft')
  await room.press('ArrowLeft')
  await expect(room).toHaveAttribute('aria-pressed', 'false')
  await room.press('ArrowRight')
  await expect(room).toHaveAttribute('aria-pressed', 'true')
  await expect(room).toBeFocused()
  await expect(plan).toHaveAccessibleName('Desk lamp · Off')
})

test('Both views keep the rail fixed while the glass thumb grows to 115% on press', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/?lang=zh#/components/light-pin')
  for (const variant of ['plan', 'room']) {
    const button = page.locator(demo + ' .light-pin[data-variant=' + variant + ']')
    const solid = button.locator('.coin-material')
    const lens = button.locator('.clear-lens')
    const rail = button.locator('.rail-inner')
    const side = variant === 'plan' ? 1 : -1
    await expectShape(solid, 32, 32)
    await button.click()
    await expectShape(rail, 64, 32)
    await expectShape(button.locator('.coin'), 32, 32, side * 9)
    await expectThumb(solid, side)
    const bounds = (await rail.boundingBox())!
    const thumb = (await solid.boundingBox())!
    const scale = variant === 'plan' ? 0.9 : 1
    expect(bounds.width).toBeCloseTo(64 * scale, 1)
    expect(Math.abs(thumb.width / bounds.width - 0.63)).toBeLessThanOrEqual(0.01)
    const left = thumb.x - bounds.x
    const top = thumb.y - bounds.y
    const end = side < 0 ? left : bounds.width - left - thumb.width
    for (const gap of [top, bounds.height - top - thumb.height, end]) {
      expect(gap / scale).toBeCloseTo(3, 1)
    }
    await expect(lens).toHaveCSS('opacity', '0')
    await expect(lens).toHaveCSS('backdrop-filter', 'none')
    await button.hover()
    await page.mouse.down()
    await expect(button).toHaveAttribute('data-pressing', '')
    if (variant === 'plan') {
      await expect(solid).toHaveCSS('box-shadow', 'none')
      await expect(solid).toHaveCSS('background-image', 'none')
      await expect(rail).toHaveCSS('background-image', 'none')
      await expect(rail).toHaveCSS('box-shadow', 'none')
    }
    await expect(lens).toHaveCSS('opacity', '1')
    await expect(solid).toHaveCSS('opacity', '0')
    await expect(lens).toHaveCSS('background-image', /radial-gradient/)
    await expect(lens).toHaveCSS('backdrop-filter', /url\(.*#lens/)
    expect(await rail.boundingBox()).toEqual(bounds)
    await expectThumb(lens, side, 1.15)
    await page.mouse.up()
    await expect(solid).toHaveCSS('opacity', '1')
    await expect(lens).toHaveCSS('backdrop-filter', 'none')
    await expectThumb(solid, -side)
  }
})

test('Escape cancels a slide and the next horizontal drag commits once', async ({ page }) => {
  await page.goto('/?lang=zh#/components/light-pin')
  const pin = page.locator(demo).getByRole('button', { name: /^落地灯/ })
  await pin.click()
  await expect(pin).toHaveAttribute('aria-pressed', 'false')
  const { x, y, width, height } = (await pin.boundingBox())!
  const dragRight = async () => {
    await page.mouse.move(x + width / 2 - 9, y + height / 2)
    await page.mouse.down()
    await page.mouse.move(x + width / 2 + 9, y + height / 2, { steps: 4 })
    await expect(pin).toHaveAttribute('data-sliding', '')
  }
  await dragRight()
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect(pin).not.toHaveAttribute('data-sliding', '')
  await expect(pin).toHaveAttribute('aria-pressed', 'false')
  await dragRight()
  await page.mouse.up()
  await expect(pin).toHaveAttribute('aria-pressed', 'true')
})

test.describe('Touch with reduced motion', () => {
  test.use({
    viewport: { width: 320, height: 720 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })

  test('Repeated taps switch without zooming or overflowing the preview', async ({ page }) => {
    await page.goto('/?lang=zh#/components/light-pin')
    const panel = page.locator(demo)
    const pin = panel.getByRole('button', { name: /^台灯/ })
    await pin.tap()
    await expect(pin).toHaveAccessibleName('台灯 · 开')
    await expectThumb(pin.locator('.coin-material'), 1)
    await pin.tap()
    await expect(pin).toHaveAccessibleName('台灯 · 关')
    await pin.tap()
    await expect(pin).toHaveAttribute('aria-pressed', 'true')
    await pin.focus()
    await page.keyboard.down('Space')
    await expect(pin).toHaveAttribute('data-pressing', '')
    await expectThumb(pin.locator('.clear-lens'), 1)
    await page.keyboard.up('Space')
    await expect(pin).toHaveAttribute('aria-pressed', 'false')
    expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  })
})
