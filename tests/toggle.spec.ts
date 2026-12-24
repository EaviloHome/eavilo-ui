import { expect, test, type Locator } from '@playwright/test'

function lens(button: Locator) {
  return button.locator('span').evaluate((thumb) => {
    const glass = getComputedStyle(thumb, '::after')
    return {
      opacity: glass.opacity,
      filter: glass.backdropFilter,
      transform: glass.transform,
      position: glass.getPropertyValue('--switch-position').trim(),
      tint: glass.backgroundColor,
    }
  })
}

test('Glass lifts at either end without moving the regular or compact switch track', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const [slug, width, height, size, travel] of [
    ['switch', 40, 24, 18, 16],
    ['device-row', 36, 22, 16, 14],
  ] as const) {
    await page.goto('/?lang=en#/components/' + slug)
    const button = page.locator('[data-demo="' + slug + '"]').getByRole('switch')
    await button.hover()
    const box = (await button.boundingBox())!
    expect(box).toMatchObject({ width, height })
    for (const on of [true, false]) {
      await expect.poll(async () => (await lens(button)).opacity).toBe('0')
      await page.mouse.down()
      await expect
        .poll(() => lens(button))
        .toMatchObject({
          opacity: '1',
          filter: expect.stringMatching(/url\(.*#lens/),
          position: on ? '1' : '0',
        })
      const glass = await lens(button)
      expect(glass.transform).not.toBe('none')
      expect(glass.tint.endsWith(', 0)')).toBe(!on)
      await expect(button).toBeChecked({ checked: on })
      expect(await button.boundingBox()).toEqual(box)
      const thumb = (await button.locator('span').boundingBox())!
      expect(thumb.width).toBe(size)
      expect(thumb.x - box.x).toBeCloseTo(3 + (on ? travel : 0))
      await page.mouse.up()
      await expect(button).toBeChecked({ checked: !on })
    }
    await expect.poll(() => lens(button)).toMatchObject({ opacity: '0', filter: 'none' })
  }
})

test('A quick activation commits immediately, and repeated keys never wait for the glass', async ({
  page,
}) => {
  await page.goto('/?lang=zh#/components/toggle')
  const panel = page.locator('[data-demo="toggle"]')
  const fan = panel.getByRole('switch', { name: '风扇' })
  const offline = panel.getByRole('switch', { name: '离线设备' })
  await fan.click()
  await expect(fan).toHaveAttribute('data-pressing', '')
  await expect(fan).toBeChecked()
  await fan.press('Space')
  await expect(fan).not.toBeChecked()
  await fan.press('Enter')
  await expect(fan).toBeChecked()
  await expect(fan).toBeFocused()
  await expect(fan).not.toHaveAttribute('data-pressing', '')
  await expect.poll(async () => (await lens(fan)).opacity).toBe('0')
  await offline.click({ force: true })
  await expect(offline).not.toBeChecked()
  await expect(offline).not.toHaveAttribute('data-pressing', '')
})

test.describe('Touch with reduced motion', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 720 },
    reducedMotion: 'reduce',
  })
  test('Repeated taps retain a stationary lens and a fixed target', async ({ page, browserName }) => {
    await page.goto('/?lang=zh#/components/switch')
    const button = page.locator('[data-demo="switch"]').getByRole('switch', { name: '智能吸附' })
    await button.scrollIntoViewIfNeeded()
    await page.evaluate(() => document.fonts.ready)
    const box = (await button.boundingBox())!
    if (browserName === 'chromium') {
      const session = await page.context().newCDPSession(page)
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
      })
      await expect.poll(() => lens(button)).toMatchObject({ opacity: '1', transform: 'none' })
      await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
      await expect.poll(() => lens(button)).toMatchObject({ opacity: '0', filter: 'none' })
      await expect(button).toBeChecked()
      await session.detach()
    }
    for (const checked of [false, true]) {
      await button.tap()
      await expect(button).toBeChecked({ checked })
      expect((await lens(button)).transform).toBe('none')
      expect(await button.boundingBox()).toEqual(box)
    }
  })
})

test('The thumb stays solid in forced colors and with reduced transparency', async ({
  page,
  browserName,
}) => {
  await page.goto('/?lang=en#/components/switch')
  const button = page.locator('[data-demo="switch"]').getByRole('switch')
  const solid = async () => {
    await button.hover()
    await page.mouse.down()
    await expect.poll(async () => (await lens(button)).filter).toBe('none')
    await expect(button.locator('span')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await page.mouse.up()
  }
  await page.emulateMedia({ forcedColors: 'active' })
  await solid()
  if (browserName === 'chromium') {
    const session = await page.context().newCDPSession(page)
    await session.send('Emulation.setEmulatedMedia', {
      features: [
        { name: 'forced-colors', value: 'none' },
        { name: 'prefers-reduced-transparency', value: 'reduce' },
      ],
    })
    await solid()
    await session.detach()
  }
})
