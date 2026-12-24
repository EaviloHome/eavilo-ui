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
  const box = (await room.boundingBox())!
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  for (const cancel of [true, false]) {
    await page.mouse.move(x - 9, y)
    await page.mouse.down()
    const lens = room.locator('.clear-lens')
    const glint = () => lens.evaluate((el) => getComputedStyle(el).backgroundImage)
    const start = await glint()
    await page.mouse.move(x, y)
    await expect(room).toHaveAttribute('data-sliding', '')
    const mid = (await lens.boundingBox())!
    expect(mid).toMatchObject({ width: 40, height: 26 })
    expect(mid.x + mid.width / 2).toBeCloseTo(x, 1)
    expect(mid.y + mid.height / 2).toBeCloseTo(y, 1)
    await page.mouse.move(x + 9, y, { steps: 3 })
    await expect(lens).toHaveCSS('backdrop-filter', /url\(.*#lens/)
    expect(await glint()).not.toBe(start)
    await expect(room).not.toBeChecked()
    if (cancel) await page.keyboard.press('Escape')
    await page.mouse.up()
    await expect(room).not.toHaveAttribute('data-sliding', '')
    await expect(room).toBeChecked({ checked: !cancel })
  }
})

test.describe('Glass reflections', () => {
  test.use({ deviceScaleFactor: 3, reducedMotion: 'no-preference' })

  test('Pressing or dragging a light keeps the sides of the lens free of a white rim', async ({
    page,
  }) => {
    await page.goto('/?lang=en#/components/light-switch')
    for (const variant of ['plan', 'room']) {
      const button = page.locator(demo + ' .light-switch[data-variant=' + variant + ']')
      const lens = button.locator('.clear-lens')
      await button.hover()
      await page.mouse.down()
      await expect(lens).toHaveCSS('opacity', '1')
      for (const dragging of [false, true]) {
        if (dragging) {
          const { x, y, width, height } = (await button.boundingBox())!
          await page.mouse.move(x + width / 2 + (variant === 'plan' ? -9 * 0.9 : 9), y + height / 2)
          await expect(button).toHaveAttribute('data-sliding', '')
        }
        const png = await lens.screenshot({ animations: 'disabled' })
        // A white ring lifts the blue channel on both amber and charcoal rails.
        // Sample across the middle, away from the two glints and the rail ends.
        const lift = await page.evaluate(async (src) => {
          const image = new Image()
          image.src = 'data:image/png;base64,' + src
          await image.decode()
          const ctx = document.createElement('canvas').getContext('2d')!
          ctx.drawImage(image, 0, 0)
          const row = ctx.getImageData(0, Math.floor(image.height / 2), image.width, 1).data
          const blue = row.filter((_, i) => i % 4 === 2)
          return Math.max(...blue) - blue[Math.floor(blue.length / 2)]
        }, png.toString('base64'))
        expect(lift).toBeLessThan(20)
      }
      await page.mouse.up()
    }
  })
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
