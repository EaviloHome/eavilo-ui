import { expect, test, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

async function open(page: Page, variant = '') {
  await page.goto('/?lang=en#/components/chat-composer' + variant)
  const root = page.locator('.chat-composer')
  const field = root.getByRole('textbox')
  const button = (name: string) => root.getByRole('button', { name, exact: true })
  await expect(field).toBeEditable()
  return { root, field, button, send: button('Send') }
}

test('Composer handles multiline drafts, composition and model changes without losing text', async ({
  page,
}) => {
  const { root, field, button, send } = await open(page)
  await field.fill('   ')
  await expect(send).toBeDisabled()
  const height = await field.evaluate((el) => el.clientHeight)
  await field.fill('书房')
  for (const values of [{ isComposing: true }, { keyCode: 229 }])
    await field.dispatchEvent('keydown', { key: 'Enter', ...values })
  await expect(field).toHaveValue('书房')
  await field.press('Shift+Enter')
  await field.press('Shift+Enter')
  await field.pressSequentially('Desk lamp')
  await expect(field).toHaveValue('书房\n\nDesk lamp')
  expect(await field.evaluate((el) => el.clientHeight)).toBeGreaterThan(height)
  await button('Switch model · Auto').click()
  await root.getByRole('option', { name: 'Eavilo Pro' }).click()
  await expect(field).toBeFocused()
  await field.press('Enter')
  await expect(page.locator('.doc-preview .hint')).toContainText('pro · 书房 Desk lamp')
  await expect(button('Switch model · Eavilo Pro')).toBeVisible()
  await expect(field).toHaveValue('')
  await expect(send).toBeDisabled()
  await expect.poll(() => field.evaluate((el) => el.clientHeight)).toBe(height)
})

test('Custom input keeps attachments and sends from the keyboard or toolbar', async ({ page }) => {
  const { root, field, send } = await open(page, '/custom')
  await expect(root.locator('textarea')).toHaveCount(0)
  await expect(field).toHaveAccessibleName('Short request')
  await expect(field).toHaveAttribute('maxlength', '80')
  await expect(field).toHaveAttribute('placeholder', 'Type a short request and press Enter…')
  await field.fill('   ')
  await field.press('Enter')
  await expect(field).toHaveValue('   ')
  await expect(send).toBeDisabled()
  await field.fill('保留书架')
  await field.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
  await expect(field).toHaveValue('保留书架')
  await field.evaluate((el) => {
    const data = new DataTransfer()
    data.items.add(new File(['test'], 'note.txt', { type: 'text/plain' }))
    el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, clipboardData: data }))
  })
  await expect(root.locator('.chat-file')).toContainText('note.txt')
  await field.press('Enter')
  await expect(page.locator('.doc-preview .hint')).toContainText('保留书架 · note.txt')
  await expect(root.locator('.chat-file')).toHaveCount(0)
  await expect(field).toHaveValue('')
  await field.fill('Leave the window clear')
  await send.click()
  await expect(page.locator('.doc-preview .hint')).toContainText('Leave the window clear')
  await expect(field).toBeFocused()
})

test('Custom input in Chinese fits a narrow touch screen with reduced motion', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 320, height: 680 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await page.goto('/?lang=zh#/components/chat-composer/custom')
    const root = page.locator('.chat-composer')
    const field = root.getByRole('textbox', { name: '一句话描述需求' })
    await field.tap()
    await field.fill('将沙发宽度改为 180 cm')
    await root.getByRole('button', { name: '发送', exact: true }).tap()
    await expect(page.locator('.doc-preview .hint')).toContainText('本地预览 · 将沙发宽度改为 180 cm')
    await expect(field).toBeFocused()
    expect(await root.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
    const checks = await new AxeBuilder({ page }).include('.chat-composer').analyze()
    expect(checks.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([])
  } finally {
    await context.close()
  }
})

test('References use the caret, keep surrounding text and never turn a choice into a send', async ({
  page,
}) => {
  const { root, field, button } = await open(page)
  await field.fill('a@example.com')
  await expect(root.getByRole('listbox')).toHaveCount(0)
  await field.fill('请参考。')
  await field.press('ArrowLeft')
  await field.pressSequentially('@eve')
  const list = root.getByRole('listbox')
  await expect(list.getByRole('option')).toHaveCount(1)
  await expect(list).toContainText('Evening scene')
  await field.press('Enter')
  await expect(field).toHaveValue('请参考。')
  await expect(field).toHaveJSProperty('selectionStart', 3)
  await expect(button('Remove reference Evening scene')).toBeVisible()
  await button('Add reference').click()
  await expect(field).toBeFocused()
  await expect(list.getByRole('option')).toHaveCount(2)
  await field.press('ArrowDown')
  await field.press('Tab')
  await expect(button('Remove reference Kitchen')).toBeVisible()
  await button('Add reference').click()
  await field.press('Escape')
  await expect(root.locator('.chat-quote')).toHaveCount(2)
  await field.press('Escape')
  await expect(root.locator('.chat-quote')).toHaveCount(1)
  await field.press('Enter')
  await expect(page.locator('.doc-preview .hint')).toContainText('Evening scene · 请参考。')
  await expect(root.locator('.chat-quote')).toHaveCount(0)
})

test('A quote from a previous message can be narrowed to a passage without replacing a draft', async ({
  page,
}) => {
  const { root, field, button } = await open(page)
  const previous = 'Keep the reading lamp'
  await field.fill(previous)
  await field.press('Enter')
  await field.fill('Move it to the desk')
  const quote = page.getByRole('button', { name: 'Quote selection or message' })
  await quote.click()
  await expect(root.locator('.chat-source')).toContainText(previous)
  await button('Remove reference Previous message').click()
  await page.getByText(previous, { exact: true }).evaluate((el) => {
    const range = document.createRange()
    range.setStart(el.firstChild!, 9)
    range.setEnd(el.firstChild!, 21)
    window.getSelection()!.removeAllRanges()
    window.getSelection()!.addRange(range)
  })
  await quote.click()
  await expect(root.locator('.chat-source span span')).toHaveText('reading lamp')
  await expect(field).toHaveValue('Move it to the desk')
  await expect(field).toBeFocused()
})

test('Picked, dropped and pasted files share a removable tray and an accessible image preview', async ({
  page,
}) => {
  const { root, field, button, send } = await open(page)
  const chooser = page.waitForEvent('filechooser')
  await button('Attach files').click()
  await (await chooser).setFiles('public/examples/grove.webp')
  const preview = button('Preview image grove.webp')
  const tray = root.getByRole('group', { name: 'Attachments' })
  await expect(tray).toHaveText('')
  await preview.hover()
  await expect(page.getByRole('tooltip')).toHaveText('Preview image')
  await expect(button('Remove attachment grove.webp')).toHaveAttribute('data-tip', 'Remove attachment')
  await preview.click()
  await expect(page.getByRole('dialog').locator('img')).toBeVisible()
  await expect(page.getByRole('dialog')).not.toContainText('grove.webp')
  await page.keyboard.press('Escape')
  await expect(preview).toBeFocused()
  await button('Remove attachment grove.webp').click()
  await expect(send).toBeDisabled()
  await expect(field).toBeFocused()
  await field.evaluate((el) => {
    const data = new DataTransfer()
    data.items.add(new File(['one'], 'note.txt', { type: 'text/plain' }))
    el.dispatchEvent(new DragEvent('dragover', { bubbles: true, dataTransfer: data }))
    el.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: data }))
  })
  await expect(root.locator('.chat-file')).toHaveCount(1)
  await expect(tray).toContainText('note.txt')
  await expect(tray.getByRole('status')).toHaveText('3 B')
  const paste = () =>
    field.evaluate((el) => {
      const data = new DataTransfer()
      data.items.add(new File(['two'], 'pasted.txt', { type: 'text/plain', lastModified: 123 }))
      el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, clipboardData: data }))
    })
  await paste()
  await expect(button('Remove attachment pasted.txt')).toBeVisible()
  await paste()
  await expect(root.getByRole('alert')).toContainText('Duplicate')
  await expect(root.locator('.chat-file')).toHaveCount(2)
  await send.click()
  await expect(page.locator('.doc-preview .hint')).toContainText('note.txt · pasted.txt')
  await expect(root.getByRole('alert')).toHaveCount(0)
  await expect(root.locator('.chat-file')).toHaveCount(0)
})

test('Media stays compact next to a document, including when a preview cannot load', async ({
  page,
}) => {
  const { root, button } = await open(page)
  const file = (name: string, mimeType: string) => ({ name, mimeType, buffer: Buffer.from('test') })
  await root
    .locator('input[type=file]')
    .setInputFiles([
      file('recording.mp3', 'audio/mpeg'),
      file('clip.mp4', 'video/mp4'),
      file('damaged.png', 'image/png'),
      file('notes.txt', 'text/plain'),
    ])
  const items = root.locator('.chat-file')
  await expect(items).toHaveText(['', '', '', /notes\.txt4\sB/])
  await expect(button('Remove attachment clip.mp4')).toBeAttached()
  await expect(items.nth(2).locator('svg.lucide-image-off')).toBeVisible()
  await button('Preview audio recording.mp3').click()
  await expect(page.getByRole('dialog').locator('audio[controls]')).toBeVisible()
  await page.keyboard.press('Escape')
  expect(await items.first().evaluate((el) => el.clientWidth)).toBeLessThan(100)
})

test('Image uploads show only the transfer status until retry succeeds', async ({ page }) => {
  const { root, button, send } = await open(page, '/upload')
  await root.locator('input[type=file]').setInputFiles('public/examples/grove.webp')
  const tray = root.getByRole('group', { name: 'Attachments' })
  await expect(tray).toHaveText('Upload failed')
  await expect(send).toBeDisabled()
  const retry = button('Retry upload grove.webp')
  await expect(retry).toHaveAttribute('data-tip', 'Retry upload')
  await retry.click()
  await expect(tray).toHaveText(/^\d+%$/)
  await expect(send).toBeEnabled()
  await expect(tray).toHaveText('')
  await expect(button('Preview image grove.webp')).toBeVisible()
})

test('Failed and pending uploads block sending until retry or removal, then Stop restores editing', async ({
  page,
}) => {
  const { root, field, button, send } = await open(page, '/upload')
  await field.fill('Keep the sofa')
  const file = (name: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(name) })
  await root
    .locator('input[type=file]')
    .setInputFiles([file('ignore.csv'), file('plan.txt'), file('remove.txt'), file('extra.txt')])
  await expect(root.getByRole('alert')).toContainText('Unsupported')
  await expect(root.getByRole('alert')).toContainText('limit')
  await expect(send).toBeDisabled()
  await button('Remove attachment remove.txt').click()
  await expect(root.getByRole('status')).toHaveText('Upload failed')
  await field.press('Enter')
  await expect(send).toBeDisabled()
  await button('Retry upload plan.txt').click()
  await expect(root.getByRole('status')).toHaveText(/%/)
  await expect(send).toBeEnabled()
  await send.click()
  await expect(field).not.toBeEditable()
  await expect(button('Remove attachment plan.txt')).toBeDisabled()
  await button('Stop generating').click()
  await expect(field).toBeEditable()
  await expect(field).toHaveValue('Keep the sofa')
  await expect(send).toBeEnabled()
  await expect(root.locator('.chat-file')).toHaveCount(1)
})

test('Touch reference and model pickers fit a narrow pane and keep the draft', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 320, height: 680 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    const { root, field, button } = await open(page)
    await field.fill('灯光')
    await button('Add reference').tap()
    const list = root.getByRole('listbox')
    await expect(list).toBeInViewport({ ratio: 1 })
    const checks = await new AxeBuilder({ page }).include('.chat-composer').analyze()
    expect(checks.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([])
    await list.getByRole('option').first().tap()
    await expect(button('Remove reference Reading nook')).toBeVisible()
    await button('Switch model · Auto').tap()
    await root.getByRole('option', { name: 'Eavilo Mini' }).tap()
    await expect(field).toHaveValue('灯光')
    await expect(button('Switch model · Eavilo Mini')).toBeVisible()
    expect(await root.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
    await button('Remove reference Reading nook').tap()
    await expect(field).toBeFocused()
    await root.locator('input[type=file]').setInputFiles('public/examples/grove.webp')
    await button('Preview image grove.webp').tap()
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).tap()
    await button('Remove attachment grove.webp').tap()
    await expect(root.locator('.chat-file')).toHaveCount(0)
    await expect(field).toHaveValue('灯光')
  } finally {
    await context.close()
  }
})
