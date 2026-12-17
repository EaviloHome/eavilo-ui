import { test, expect, type Page } from '@playwright/test'

declare global {
  interface Window {
    chatVoice: {
      calls: string[]
      result: (...phrases: string[]) => void
      end: () => void
      deny: () => void
    }
  }
}

async function openComposer(page: Page) {
  // Replace both browser constructors before the app loads. No actual audio is captured.
  await page.addInitScript(() => {
    const calls: string[] = []
    class Recognition {
      lang = ''
      onresult?: (event: { results: { isFinal: boolean; 0: { transcript: string } }[] }) => void
      onerror?: (event: { error: string }) => void
      onend?: () => void
      start() {
        calls.push(this.lang)
        active = this
      }
      stop() {
        calls.push('stop')
      }
      abort() {
        calls.push('abort')
      }
    }
    let active: Recognition
    window.chatVoice = {
      calls,
      result: (...phrases) =>
        active.onresult?.({
          results: phrases.map((transcript) => ({ isFinal: true, 0: { transcript } })),
        }),
      end: () => active.onend?.(),
      deny: () => active.onerror?.({ error: 'not-allowed' }),
    }
    for (const name of ['SpeechRecognition', 'webkitSpeechRecognition'])
      Object.defineProperty(window, name, { value: Recognition, configurable: true })
  })
  await page.goto('/?lang=zh#/components/chat-composer')
  const composer = page.locator('.chat-composer')
  const field = composer.locator('textarea')
  const button = (name: string) => composer.getByRole('button', { name, exact: true })
  const calls = () => page.evaluate(() => window.chatVoice.calls)
  await expect(field).toBeEditable()
  expect(await calls()).toEqual([])
  return { composer, field, button, calls }
}

test('Dictation replaces a selection and waits for the last phrase without sending', async ({
  page,
}) => {
  const { composer, field, button, calls } = await openComposer(page)
  await field.fill('将灯调亮')
  await field.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(1, 2))
  await button('语音输入').click()
  await expect(composer.getByRole('status')).toHaveText('正在听…')
  await expect(field).not.toBeEditable()
  await page.evaluate(() => window.chatVoice.result('客厅'))
  await expect(field).toHaveValue('将客厅调亮')
  await field.press('Enter')
  await button('完成语音输入').click()
  await expect(composer.getByRole('status')).toHaveText('正在转写…')
  await expect(button('完成语音输入')).toBeDisabled()
  expect(await calls()).toEqual(['zh-CN', 'stop'])
  await page.evaluate(() => {
    window.chatVoice.result('客厅', '主灯')
    window.chatVoice.end()
  })
  await expect(field).toHaveValue('将客厅主灯调亮')
  await expect(field).toBeFocused()
  await expect(field).toHaveJSProperty('selectionStart', 5)
  await expect(field).toHaveJSProperty('selectionEnd', 5)
  await expect(button('发送')).toBeEnabled()
})

test('Cancelling and resetting discard speech and abort recognition', async ({ page }) => {
  const { field, button, calls } = await openComposer(page)
  await field.fill('原稿')
  await button('语音输入').click()
  await page.evaluate(() => window.chatVoice.result('新词'))
  await expect(field).toHaveValue('原稿新词')
  await field.press('Escape')
  await expect(field).toHaveValue('原稿')
  await expect(field).toBeFocused()
  await button('语音输入').click()
  await button('完成语音输入').click()
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    window.chatVoice.result('迟到的结果')
    window.chatVoice.end()
  })
  await expect(field).toHaveValue('原稿')
  await button('语音输入').click()
  await button('取消语音输入').click()
  await button('语音输入').click()
  await page.getByRole('button', { name: '重置示例', exact: true }).click()
  await expect(field).toBeEditable()
  expect(await calls()).toEqual([
    'zh-CN',
    'abort',
    'zh-CN',
    'stop',
    'abort',
    'zh-CN',
    'abort',
    'zh-CN',
    'abort',
  ])
})

test('Permission errors and empty speech keep the original draft editable', async ({ page }) => {
  const { composer, field, button } = await openComposer(page)
  await field.fill('保留这条消息')
  await button('语音输入').click()
  await page.evaluate(() => window.chatVoice.result('临时内容'))
  await page.evaluate(() => window.chatVoice.deny())
  await expect(composer.getByRole('alert')).toContainText('权限')
  await expect(field).toHaveValue('保留这条消息')
  await expect(field).toBeEditable()
  await button('语音输入').click()
  await expect(composer.getByRole('alert')).toHaveCount(0)
  await page.evaluate(() => window.chatVoice.end())
  await expect(composer.getByRole('alert')).toContainText('没有听到声音')
  await expect(field).toHaveValue('保留这条消息')
  await expect(button('发送')).toBeEnabled()
})
