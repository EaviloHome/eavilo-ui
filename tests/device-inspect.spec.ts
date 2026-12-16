import { expect, test } from '@playwright/test'

test('DeviceRow without onChange keeps one full-row details button and restores focus', async ({
  page,
}) => {
  await page.goto('/?lang=zh#/components/device-row/inspect')
  const row = page.locator('[data-demo="device-row"] .device-row.card.active')
  const details = row.getByRole('button', { name: /温湿度传感器.*卧室.*23\.5 °C/ })
  await expect(row.locator('button')).toHaveCount(1)
  await expect(row.getByRole('switch')).toHaveCount(0)
  await expect(details).toHaveClass('device-item static')
  await expect(details).toHaveAttribute('data-device', 'bedroom-climate')
  await expect(details.locator('.live-ic')).toHaveAttribute('data-on', 'true')
  await page.evaluate(() => document.fonts.ready)
  expect(await details.boundingBox()).toEqual(await row.boundingBox())

  const dialog = page.getByRole('dialog', { name: '温湿度传感器' })
  await details.press('Enter')
  await expect(dialog).toContainText('相对湿度 48%')
  await page.keyboard.press('Escape')
  await expect(details).toBeFocused()
  await expect(row.locator('.live-ic')).toHaveAttribute('data-on', 'true')
})

test('The far edge of a narrow sensor row opens its details on touch', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 710 },
  })
  try {
    await page.goto('/?lang=en#/components/device-row/inspect')
    const row = page.locator('[data-demo="device-row"] .device-row')
    await page.evaluate(() => document.fonts.ready)
    await row.scrollIntoViewIfNeeded()
    const { x, y, width, height } = (await row.boundingBox())!
    await page.touchscreen.tap(x + width - 3, y + height / 2)
    const dialog = page.getByRole('dialog', { name: 'Climate sensor' })
    await expect(dialog).toContainText('Bedroom')
    await dialog.getByRole('button', { name: 'Close' }).tap()
    await expect(dialog).toHaveCount(0)
  } finally {
    await page.close()
  }
})

test('Passing onChange keeps power and inspection separate', async ({ page }) => {
  await page.goto('/?lang=en#/components/device-row')
  const row = page.locator('[data-demo="device-row"] .device-row')
  const power = row.getByRole('switch')
  await power.click()
  await expect(power).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await row.locator('[data-device="light"]').click()
  const dialog = page.getByRole('dialog', { name: 'Ceiling light' })
  await expect(dialog.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
})
