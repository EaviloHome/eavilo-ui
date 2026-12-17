import { expect, test, type Locator } from '@playwright/test'

const paste = (field: Locator, text: string) =>
  field.evaluate((input, text) => {
    const data = new DataTransfer()
    data.setData('text/plain', text)
    input.dispatchEvent(
      new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }),
    )
  }, text)

test('CodeInput keeps one focus and preserves selection when a code is edited', async ({ page }) => {
  await page.goto('/?lang=zh#/components/code-input')
  const stage = page.locator('.doc-demo [data-demo="code-input"]')
  await expect(stage.getByRole('textbox')).toHaveCount(1)
  const field = stage.getByRole('textbox', { name: '六位验证码' })
  const cells = stage.locator('.code-input > span > span')
  await expect(cells).toHaveCount(6)
  await expect(cells.nth(3)).toHaveAttribute('data-group', '')
  await field.pressSequentially('k7-m 9qf')
  await expect(field).toHaveValue('K7M9QF')
  await expect(field).toBeFocused()
  await expect(cells.last()).toHaveAttribute('data-caret', 'after')
  await field.press('ArrowLeft')
  await field.press('Shift+ArrowLeft')
  await expect(cells.nth(4)).toHaveAttribute('data-selected', '')
  await field.press('a')
  await expect(field).toHaveValue('K7M9AF')
  await expect(cells.last()).toHaveAttribute('data-caret', 'before')
  await field.press('Backspace')
  await expect(field).toHaveValue('K7M9F')
  await field.press('b')
  await expect(field).toHaveValue('K7M9BF')
  const slot = (await cells.nth(1).boundingBox())!
  await page.mouse.click(slot.x + slot.width * 0.25, slot.y + slot.height / 2)
  await field.press('Delete')
  await expect(field).toHaveValue('KM9BF')
  await paste(field, 'x')
  await expect(field).toHaveValue('KXM9BF')
  await field.press('Tab')
  await expect(field).not.toBeFocused()
})

test('CodeInput accepts formatted pastes as a whole and rejects malformed or long values', async ({
  page,
}) => {
  await page.goto('/?lang=en#/components/code-input')
  const field = page.getByRole('textbox', { name: 'Six-character code' })
  await field.focus()
  await field.fill('a2')
  await paste(field, ' k7m-9qf ')
  await expect(field).toHaveValue('K7M9QF')
  for (const text of ['f'.repeat(32), 'XYZ0123', '2?34XY', '12ß34']) {
    await paste(field, text)
    await expect(field).toHaveValue('K7M9QF')
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByRole('alert')).toBeVisible()
  }
  await paste(field, 't4x 8hp')
  await expect(field).toHaveValue('T4X8HP')
  await expect(field).toHaveAttribute('aria-invalid', 'false')
  await field.fill('M7K8')
  expect(await field.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(false)
  await field.fill('1234567')
  await expect(field).toHaveValue('M7K8')
})

test('Numeric CodeInput on touch keeps leading zeroes, ignores letters and fits narrow screens', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 720 },
    reducedMotion: 'reduce',
  })
  try {
    await page.goto('/?lang=en#/components/code-input/numeric')
    const field = page.getByRole('textbox', { name: 'Four-digit code' })
    await expect(field).toHaveAttribute('inputmode', 'numeric')
    await expect(page.locator('.code-input [data-group]')).toHaveCount(0)
    await field.tap()
    await field.pressSequentially('0a2')
    await expect(field).toHaveValue('02')
    await paste(field, '00-34')
    await expect(field).toHaveValue('0034')
    expect(await field.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(true)
    const cells = page.locator('.code-input > span > span')
    await expect(cells).toHaveCount(4)
    const second = (await cells.nth(1).boundingBox())!
    await page.touchscreen.tap(second.x + second.width * 0.25, second.y + second.height / 2)
    await field.press('Backspace')
    await expect(field).toHaveValue('034')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  } finally {
    await page.close()
  }
})
