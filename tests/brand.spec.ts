import { expect, test } from '@playwright/test'

test('Brand progress follows the task in both directions while the wordmark stays still', async ({
  page,
}) => {
  await page.goto('/?lang=zh#/components/loader')
  const stage = page.locator('[data-demo=loader]')
  const slider = stage.getByRole('slider')
  const mark = stage.getByRole('progressbar', { name: '加载进度' })
  const word = stage.locator('.loader-logo img')
  const bounds = await word.boundingBox()
  const lettering = await word.screenshot()
  const frame = async (value: number) => {
    await slider.fill(String(value))
    await expect(mark).toHaveAttribute('aria-valuenow', String(value))
    await expect(stage.locator('output')).toHaveText(value + '%')
    expect(await word.boundingBox()).toEqual(bounds)
    return mark.screenshot()
  }
  const start = await frame(0)
  const middle = await frame(50)
  const end = await frame(100)
  expect(start.equals(middle)).toBe(false)
  expect(end.equals(middle)).toBe(false)
  expect((await frame(50)).equals(middle)).toBe(true)
  expect((await word.screenshot()).equals(lettering)).toBe(true)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await stage.getByRole('switch').press('Space')
  await expect(word).toHaveCount(0)
  await expect(mark).toHaveAttribute('aria-valuenow', '50')
  await slider.press('Home')
  await expect(mark).toHaveAttribute('aria-valuenow', '0')
  await slider.press('End')
  await expect(mark).toHaveAttribute('aria-valuenow', '100')
  expect(await mark.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
})

test('Waiting keeps a single status label with the full logo, including on a narrow touch screen', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    reducedMotion: 'no-preference',
    viewport: { width: 320, height: 680 },
  })
  try {
    await page.goto('/?lang=en#/components/waiting')
    const stage = page.locator('[data-demo=waiting]')
    const status = stage.getByRole('status')
    const toggle = stage.getByRole('switch', { name: 'Full logo' })
    const mark = status.getByRole('img', { name: 'Loading' })
    await expect(status.locator('img')).toHaveCount(1)
    await toggle.tap()
    await expect(status.locator('img')).toHaveCount(2)
    await expect(status.getByRole('img')).toHaveCount(1)
    const word = status.locator('img[aria-hidden]')
    const original = await word.screenshot()
    const loop = await mark.getAttribute('src')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(mark).not.toHaveAttribute('src', loop!)
    await mark.evaluate((img: HTMLImageElement) => img.decode())
    expect((await word.screenshot()).equals(original)).toBe(true)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(mark).toHaveAttribute('src', loop!)
    await toggle.tap()
    await expect(word).toHaveCount(0)
  } finally {
    await page.close()
  }
})
