import { test, expect } from '@playwright/test'
test('CopyButton preserves the action width, resets feedback and supports manual keyboard copying', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          if (document.body.dataset.copied) throw Error('Denied')
          document.body.dataset.copied = text
        },
      },
    })
  })
  await page.goto('/?lang=en#/components/copy-button')
  const example = page.locator('[data-demo="copy-button"]')
  const button = example.getByRole('button', { name: 'Copy code', exact: true })
  await button.focus()
  const width = (await button.boundingBox())!.width
  await button.press('Enter')
  await expect(page.locator('body')).toHaveAttribute('data-copied', 'K7M9QF')
  await expect(example.getByRole('status')).toHaveText('Copied')
  expect((await example.getByRole('button', { name: 'Copied' }).boundingBox())!.width).toBe(width)
  await expect(button).toBeFocused()
  await button.press('Space')
  const text = page.getByRole('dialog', { name: 'Copy manually' }).getByRole('textbox')
  await expect(text).toHaveValue('K7M9QF')
  await expect(text).toBeFocused()
  await text.press('Escape')
  await expect(button).toBeFocused()
})
