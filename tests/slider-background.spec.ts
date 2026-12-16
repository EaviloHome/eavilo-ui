import { expect, test, type Locator } from '@playwright/test'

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
