import { expect, test } from '@playwright/test'

const demo = '[data-demo="light-switch"]'

test('The standalone switches act on the first click and expose independent power states', async ({
  page,
}) => {
  await page.goto('/?lang=en#/composite/devices')
  await page.locator('.doc-card-caption[href="#/components/light-switch"]').click()
  const panel = page.locator(demo)
  const plan = panel.getByRole('switch', { name: 'Desk lamp' })
  const room = panel.getByRole('switch', { name: 'Floor lamp' })
  await expect(panel.locator('.light-pin, [aria-expanded], [aria-current]')).toHaveCount(0)
  await expect(plan).toBeChecked()
  await expect(room).not.toBeChecked()
  await plan.click()
  await expect(plan).not.toBeChecked()
  await expect(plan).toHaveAttribute('data-tip', 'Desk lamp')
  await room.press('ArrowRight')
  await room.press('ArrowRight')
  await expect(room).toBeChecked()
  await expect(room).toBeFocused()
  await room.press('Space')
  await expect(room).not.toBeChecked()
  await room.press('Enter')
  await expect(room).toBeChecked()
  await room.press('ArrowLeft')
  await expect(room).not.toBeChecked()
  await expect(plan).not.toBeChecked()
})

test('The standalone light switch follows a drag and allows Escape to cancel it', async ({ page }) => {
  await page.goto('/?lang=zh#/components/light-switch')
  const room = page.locator(demo).getByRole('switch', { name: '落地灯' })
  const { x, y, width, height } = (await room.boundingBox())!
  for (const cancel of [true, false]) {
    await page.mouse.move(x + width / 2 - 13, y + height / 2)
    await page.mouse.down()
    const lens = room.locator('.clear-lens')
    const glint = () => lens.evaluate((el) => getComputedStyle(el).backgroundImage)
    const start = await glint()
    await page.mouse.move(x + width / 2 + 13, y + height / 2, { steps: 5 })
    await expect(room).toHaveAttribute('data-sliding', '')
    await expect(lens).toHaveCSS('backdrop-filter', /url\(.*#lens/)
    expect(await glint()).not.toBe(start)
    await expect(room).not.toBeChecked()
    if (cancel) await page.keyboard.press('Escape')
    await page.mouse.up()
    await expect(room).not.toHaveAttribute('data-sliding', '')
    await expect(room).toBeChecked({ checked: !cancel })
  }
})

test.describe('Touch with reduced motion', () => {
  test.use({
    viewport: { width: 320, height: 720 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  test('Both switches fit and respond to repeated taps without a selection step', async ({ page }) => {
    await page.goto('/?lang=zh#/components/light-switch')
    const panel = page.locator(demo)
    const plan = panel.getByRole('switch', { name: '台灯' })
    const box = await plan.boundingBox()
    await plan.tap()
    await expect(plan).not.toBeChecked()
    await plan.tap()
    await expect(plan).toBeChecked()
    expect(await plan.boundingBox()).toEqual(box)
    expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  })
})
