import { expect, test } from '@playwright/test'

test.use({
  deviceScaleFactor: 2,
  reducedMotion: 'no-preference',
  launchOptions: async ({ browserName, launchOptions }, use) => {
    if (browserName !== 'chromium') return use(launchOptions)
    await use({
      ...launchOptions,
      ignoreDefaultArgs: ['--force-color-profile=srgb'],
      args: [...(launchOptions.args ?? []), '--force-color-profile=display-p3-d65'],
    })
  },
})

test('Dragging across 2D and 3D keeps all labels and icons legible', async ({ page, browserName }) => {
  const start = Date.now()
  await page.clock.install({ time: start })
  await page.goto('/?lang=zh#/components/segments')
  const group = page.locator('[data-demo="segments"] .segments')
  await expect(group).toHaveAttribute('data-indicator', '')
  await group.scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
  await page.clock.pauseAt(start + 60_000)
  const buttons = group.getByRole('button')
  if (browserName === 'chromium')
    expect(await page.evaluate(() => matchMedia('(color-gamut: p3)').matches)).toBe(true)

  // Compare each half to its own resting ink. A few bright scraps can survive
  // even when the icon, label or unselected split-view glyph has disappeared.
  const coverage = async () => {
    const counts: number[] = []
    for (const button of await buttons.all()) {
      const png = await button.screenshot({ animations: 'disabled' })
      const halves = await page.evaluate(async (src) => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + src
        await image.decode()
        const { width, height } = image
        const ctx = document.createElement('canvas').getContext('2d')!
        ctx.drawImage(image, 0, 0)
        const { data } = ctx.getImageData(0, 0, width, height)
        const ink = [0, 0]
        for (let p = 0; p < data.length; p += 4) {
          if (data[p + 1] > 135) ink[(p / 4) % width < width / 2 ? 0 : 1]++
        }
        return ink
      }, png.toString('base64'))
      counts.push(...halves)
    }
    return counts
  }
  const idle = await coverage()
  await buttons.nth(1).hover()
  await page.mouse.down()
  const pressed = await coverage()
  const first = (await buttons.first().boundingBox())!
  await page.mouse.move(first.x + first.width / 2 + 5, first.y + first.height / 2)
  const dragged = await coverage()
  await page.mouse.up()
  await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true')
  for (const [i, count] of idle.entries()) {
    expect(count).toBeGreaterThan(20)
    for (const actual of [pressed[i], dragged[i]]) {
      expect(actual).toBeGreaterThan(count * 0.65)
      expect(actual).toBeLessThan(count * 1.5)
    }
  }
})
