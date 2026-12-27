import { expect, test, type Locator } from '@playwright/test'

// Compare actual track pixels. Chromium can rasterize the same gradients with
// different rounding when the pressed thumb introduces a backdrop filter.
// Keep the compositor and filter enabled, but use one raster path for this file.
test.use({
  launchOptions: async ({ browserName, launchOptions }, use) => {
    await use(
      browserName === 'chromium'
        ? { ...launchOptions, args: [...(launchOptions.args ?? []), '--disable-gpu-rasterization'] }
        : launchOptions,
    )
  },
})

test.describe('Glass thumb', () => {
  test.use({ deviceScaleFactor: 3, reducedMotion: 'no-preference' })

  test('The lens reveals the selected hue and bends only the band inside its rim', async ({
    page,
    browserName,
  }) => {
    await page.goto('/?lang=en#/components/color-picker')
    const hue = page
      .locator('[data-demo=color-picker]')
      .getByRole('slider', { name: 'Color', exact: true })
    // Screenshot animation control cannot finish a UA shadow tree transition.
    await hue.evaluate((el) => el.style.setProperty('--thumb-motion', 'none'))
    await hue.fill('180')
    // Match the pointer position and clear the keyboard ring in both frames.
    await hue.blur()
    await hue.hover()
    const before = await hue.screenshot({ animations: 'disabled' })
    await page.mouse.down()
    await expect(hue).toHaveValue('180')
    const held = await hue.screenshot({ animations: 'disabled' })
    const pixels = await page.evaluate(
      async (frames) => {
        const [rest, press] = await Promise.all(
          frames.map(async (src) => {
            const image = new Image()
            image.src = 'data:image/png;base64,' + src
            await image.decode()
            const c = document.createElement('canvas')
            c.width = image.width
            c.height = image.height
            const ctx = c.getContext('2d')!
            ctx.drawImage(image, 0, 0)
            return ctx.getImageData(0, 0, c.width, c.height)
          }),
        )
        const { width, height } = press
        const mid = Math.floor(width / 2)
        const band = (x: number) => {
          let count = 0
          for (let y = 0; y < height; y++) {
            const p = 4 * (y * width + mid + x)
            if (press.data[p + 1] + press.data[p + 2] - 2 * press.data[p] > 225) count++
          }
          return count / devicePixelRatio
        }
        // Compare both sides beyond the glass and its shadow, pixel for pixel.
        const unchanged = press.data.every(
          (value, i) =>
            Math.abs((Math.floor(i / 4) % width) - mid) < 48 * devicePixelRatio ||
            value === rest.data[i],
        )
        const rim = Math.max(...Array.from({ length: 21 }, (_, i) => band(14 * devicePixelRatio + i)))
        return { unchanged, center: band(0), rim }
      },
      [before, held].map((png) => png.toString('base64')),
    )
    expect(pixels.unchanged).toBe(true)
    expect(pixels.center).toBeCloseTo(12, 0)
    // WebKit paints the transparent surface but ignores SVG backdrop filters.
    if (browserName === 'chromium') expect(pixels.rim).toBeGreaterThan(pixels.center + 1)
    await page.mouse.up()
    await expect(hue).not.toHaveAttribute('data-pressing', '')
  })
})

// The range track lives in a browser shadow tree. Sample its painted pixels
// away from the thumb, since the input can animate while the track stands still.
async function rail(glass: Locator) {
  const png = await glass.screenshot({ scale: 'css' })
  return glass.evaluate(async (_, src) => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + src
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    const column = ctx.getImageData(Math.floor(image.width / 4), 0, 1, image.height).data
    let height = 0
    for (let i = 0; i < column.length; i += 4) {
      if (column[i] + column[i + 1] + column[i + 2] > 300) height++
    }
    const mid = Math.floor(image.height / 2) * 4
    return { height, blue: column[mid + 2] }
  }, png.toString('base64'))
}

test('Slider backgrounds change independently of the value, hit area and motion preference', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/?lang=en#/components/slider/background')
  const stage = page.locator('[data-variant=SliderBackground]')
  const glass = stage.getByRole('slider', { name: /glass/i })
  const bar = stage.locator('.filled-slider')
  const fill = bar.locator('.level-fill')
  await stage.getByRole('button', { name: 'Solid' }).click()
  await expect(bar).toHaveCSS('background-color', 'rgb(35, 71, 68)')
  await expect(fill).toHaveCSS('background-color', 'rgb(134, 217, 211)')
  await expect(bar).toHaveCSS('height', '60px')
  expect((await glass.boundingBox())!.height).toBeGreaterThanOrEqual(32)
  expect(await rail(glass)).toEqual({ height: 12, blue: 211 })
  await glass.fill('50')
  await stage.getByRole('button', { name: 'Gradient' }).click()
  for (const layer of [bar, fill]) await expect(layer).toHaveCSS('background-image', /linear-gradient/)
  for (const control of [glass, bar]) await expect(control).toHaveCSS('animation-name', 'none')
  await stage.getByRole('button', { name: 'Flow' }).click()
  const sample = async (fraction: number) => {
    for (const control of [glass, bar]) {
      await control.evaluate((el, t) => {
        const motion = el.getAnimations().find((a) => a instanceof CSSAnimation)!
        motion.pause()
        motion.currentTime = t * Number(motion.effect!.getComputedTiming().duration)
      }, fraction)
    }
    for (const layer of [bar, fill]) {
      await expect(layer).toHaveCSS('background-position', fraction * 100 + '% 50%')
    }
    return (await rail(glass)).blue
  }
  expect(Math.abs((await sample(0)) - (await sample(1)))).toBeGreaterThan(50)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const control of [glass, bar]) await expect(control).toHaveCSS('animation-name', 'none')
  await expect(bar.locator('output')).toHaveText('50%')
  await bar.getByRole('slider').press('ArrowRight')
  await expect(glass).toHaveValue('51')
})
