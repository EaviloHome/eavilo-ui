import { expect, test, type Page } from '@playwright/test'

async function example(page: Page, lang: 'zh' | 'en') {
  await page.goto('/?lang=' + lang + '#/components/split-slider')
  return page.locator('[data-demo="split-slider"] .split-slider')
}

test('One rail, separate endpoints, keyboard focus and closure percentages', async ({
  page,
  browserName,
}) => {
  const group = await example(page, 'en')
  const left = group.getByRole('slider', { name: 'Left' })
  const right = group.getByRole('slider', { name: 'Right' })
  const readouts = group.locator('output')
  const rail = group.locator('.split-rail')
  await expect(group).toHaveAccessibleName('Curtain closure')
  await expect(readouts).toHaveText(['80%', '35%'])
  await expect(left).toHaveCSS('direction', 'ltr')
  await expect(right).toHaveCSS('direction', 'rtl')
  await left.press('Home')
  await page.keyboard.press(
    browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab',
  )
  await expect(right).toBeFocused()
  await right.press('Home')
  await expect(readouts).toHaveText(['0%', '0%'])
  await right.press('ArrowLeft')
  await expect(right).toHaveAttribute('aria-valuetext', '1%')
  await right.press('ArrowRight')
  await expect(right).toHaveValue('0')
  await right.press('ArrowLeft')
  await left.press('ArrowRight')
  await expect(readouts).toHaveText(['1%', '1%'])
  await left.press('End')
  await right.press('End')
  await expect(readouts).toHaveText(['100%', '100%'])
  await expect(left).toHaveAttribute('aria-valuetext', '100%')
  const tick = await rail.evaluate((el) => {
    const line = getComputedStyle(el, '::after')
    return [line.left, line.height, line.pointerEvents]
  })
  expect(tick).toEqual([(await rail.boundingBox())!.width / 2 + 'px', '16px', 'none'])
})

test('Dragging through the center stops at 100% without moving the other thumb', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const group = await example(page, 'zh')
  const left = group.getByRole('slider', { name: '左' })
  const right = group.getByRole('slider', { name: '右' })
  const readouts = group.locator('output')
  await left.hover()
  const a = (await left.boundingBox())!
  const b = (await right.boundingBox())!
  expect(a.y).toBeCloseTo(b.y)
  expect(a.x + a.width).toBeCloseTo(b.x)
  const y = a.y + a.height / 2
  await page.mouse.move(a.x + 1, y)
  await page.mouse.down()
  await expect(readouts).toHaveText(['0%', '35%'])
  await page.mouse.move(b.x + b.width - 1, y, { steps: 6 })
  await page.mouse.up()
  await expect(readouts).toHaveText(['100%', '35%'])
  await page.mouse.click(b.x + 1, y)
  await expect(readouts).toHaveText(['100%', '100%'])
  // Grab each of the two adjacent thumbs separately.
  await page.mouse.move(b.x - 18, y)
  await page.mouse.down()
  await page.mouse.move(a.x + 1, y, { steps: 6 })
  await page.mouse.up()
  await expect(readouts).toHaveText(['0%', '100%'])
  await page.mouse.move(b.x + 18, y)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width - 1, y, { steps: 6 })
  await page.mouse.up()
  await expect(readouts).toHaveText(['0%', '0%'])
})

test.describe('Touch', () => {
  test.use({ viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true })
  test('Both halves work at narrow widths with reduced motion', async ({ page }) => {
    const group = await example(page, 'zh')
    const left = group.getByRole('slider').first()
    const right = group.getByRole('slider').last()
    const readouts = group.locator('output')
    const a = (await left.boundingBox())!
    const b = (await right.boundingBox())!
    expect(a.height).toBeGreaterThanOrEqual(40)
    expect(await group.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    await left.tap({ position: { x: a.width - 2, y: 18 } })
    await right.tap({ position: { x: b.width - 2, y: 18 } })
    await expect(readouts).toHaveText(['100%', '0%'])
    expect(
      await right.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--thumb-scale'))),
    ).toBe(1)
    await right.tap({ position: { x: 2, y: 18 } })
    await left.tap({ position: { x: 2, y: 18 } })
    await expect(readouts).toHaveText(['0%', '100%'])
  })
})
