import { expect, test, type Locator } from '@playwright/test'

const demo = '[data-demo="light-pin"]'

async function settledWidth(thumb: Locator) {
  return thumb.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations().map((animation) => animation.finished))
    return el.getBoundingClientRect().width
  })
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
    await button.click()
    const resting = await settledWidth(solid)
    const rail = button.locator('.rail-inner')
    const bounds = await rail.boundingBox()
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
    expect((await settledWidth(lens)) / resting).toBeCloseTo(1.15, 2)
    await page.mouse.up()
    await expect(solid).toHaveCSS('opacity', '1')
    await expect(lens).toHaveCSS('backdrop-filter', 'none')
    expect(await settledWidth(solid)).toBeCloseTo(resting, 2)
  }
})

test('Escape cancels a slide and the next horizontal drag commits once', async ({ page }) => {
  await page.goto('/?lang=zh#/components/light-pin')
  const pin = page.locator(demo).getByRole('button', { name: /^落地灯/ })
  await pin.click()
  await expect(pin).toHaveAttribute('aria-pressed', 'false')
  const { x, y, width, height } = (await pin.boundingBox())!
  const dragRight = async () => {
    await page.mouse.move(x + width / 2 - 13, y + height / 2)
    await page.mouse.down()
    await page.mouse.move(x + width / 2 + 13, y + height / 2, { steps: 4 })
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
    const width = await settledWidth(pin.locator('.coin-material'))
    await pin.tap()
    await expect(pin).toHaveAccessibleName('台灯 · 关')
    await pin.tap()
    await expect(pin).toHaveAttribute('aria-pressed', 'true')
    await pin.focus()
    await page.keyboard.down('Space')
    await expect(pin).toHaveAttribute('data-pressing', '')
    expect(await settledWidth(pin.locator('.clear-lens'))).toBeCloseTo(width, 2)
    await page.keyboard.up('Space')
    await expect(pin).toHaveAttribute('aria-pressed', 'false')
    expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  })
})
