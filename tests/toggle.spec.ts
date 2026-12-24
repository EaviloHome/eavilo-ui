import { expect, test, type Locator } from '@playwright/test'

const sizes = [
  { slug: 'switch', width: 48, height: 24, thumb: { width: 30, height: 18 }, travel: 12 },
  { slug: 'device-row', width: 44, height: 22, thumb: { width: 28, height: 16 }, travel: 10 },
] as const

function lens(button: Locator) {
  return button.locator('span').evaluate((thumb) => {
    const glass = getComputedStyle(thumb, '::after')
    const matrix = new DOMMatrixReadOnly(glass.transform === 'none' ? undefined : glass.transform)
    return {
      scale: [matrix.a, matrix.d],
      origin: glass.transformOrigin.split(' ').map(parseFloat),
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
  for (const { slug, width, height, thumb: size, travel } of sizes) {
    await page.goto('/?lang=en#/components/' + slug)
    const button = page.locator('[data-demo="' + slug + '"]').getByRole('switch')
    await button.hover()
    const box = (await button.boundingBox())!
    expect(box).toMatchObject({ width, height })
    for (const on of [true, false]) {
      const position = on ? '1' : '0'
      await expect.poll(() => lens(button)).toMatchObject({ opacity: '0', position })
      const thumb = (await button.locator('span').boundingBox())!
      expect(thumb).toMatchObject(size)
      expect(Math.abs(thumb.width / box.width - 0.63)).toBeLessThanOrEqual(0.01)
      expect(thumb.y - box.y).toBeCloseTo(3)
      expect(box.y + height - thumb.y - thumb.height).toBeCloseTo(3)
      expect(thumb.x - box.x).toBeCloseTo(3 + (on ? travel : 0))
      const radius = size.height / 2
      const cap = on ? size.width - radius : radius
      expect(thumb.x + cap - box.x).toBeCloseTo(on ? width - height / 2 : height / 2)
      expect(thumb.y + radius - box.y).toBeCloseTo(height / 2)
      await page.mouse.down()
      await expect
        .poll(() => lens(button))
        .toMatchObject({
          opacity: '1',
          filter: expect.stringMatching(/url\(.*#lens/),
          position,
          origin: [cap, radius],
          scale: [expect.closeTo(1.46, 4), expect.closeTo(1.46, 4)],
        })
      const glass = await lens(button)
      const pressedPercent = Math.round((thumb.width * glass.scale[0] * 100) / box.width)
      expect(Math.abs(pressedPercent - 92)).toBeLessThanOrEqual(1)
      expect(glass.tint.endsWith(', 0)')).toBe(!on)
      await expect(button).toBeChecked({ checked: on })
      expect(await button.boundingBox()).toEqual(box)
      expect(await button.locator('span').boundingBox()).toEqual(thumb)
      await page.mouse.up()
      await expect(button).toBeChecked({ checked: !on })
    }
    await expect.poll(() => lens(button)).toMatchObject({ opacity: '0', filter: 'none' })
  }
})

test('Both thumb sizes follow a partial drag and switch once on release', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const { slug, travel } of sizes) {
    await page.goto('/?lang=en#/components/' + slug)
    const button = page.locator('[data-demo="' + slug + '"]').getByRole('switch')
    await button.hover()
    const box = (await button.boundingBox())!
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2
    const changes = await button.evaluateHandle((el) => {
      const states: (string | null)[] = []
      new MutationObserver((records) => states.push(...records.map((r) => r.oldValue))).observe(el, {
        attributeFilter: ['aria-checked'],
        attributeOldValue: true,
      })
      return states
    })
    await page.mouse.move(x + travel / 2, y)
    await page.mouse.down()
    await page.mouse.move(x, y)
    await expect(button).toHaveAttribute('data-sliding', '')
    const thumb = (await button.locator('span').boundingBox())!
    await expect
      .poll(() => lens(button))
      .toMatchObject({
        opacity: '1',
        position: '0.5',
        origin: [thumb.width / 2, thumb.height / 2],
      })
    expect(thumb.x + thumb.width / 2).toBeCloseTo(x)
    expect(await button.boundingBox()).toEqual(box)
    await page.mouse.move(x - 2, y)
    await expect(button).toBeChecked()
    expect(await changes.jsonValue()).toEqual([])
    await page.mouse.up()
    await expect(button).not.toBeChecked()
    await expect(button).not.toHaveAttribute('data-sliding', '')
    expect(await changes.jsonValue()).toEqual(['true'])
    await page.mouse.click(x, y)
    await expect(button).toBeChecked()
    expect(await changes.jsonValue()).toEqual(['true', 'false'])
  }
})

test('Returning to the starting side, interruptions and disabled switches never toggle', async ({
  page,
}) => {
  await page.goto('/?lang=en#/components/toggle')
  const panel = page.locator('[data-demo="toggle"]')
  const half = sizes[0].travel / 2
  for (const action of ['midpoint', 'reverse', 'escape', 'blur', 'vertical', 'disabled']) {
    const button = panel.getByRole('switch', { name: action === 'disabled' ? 'Offline device' : 'Fan' })
    await button.hover()
    const box = (await button.boundingBox())!
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2
    await page.mouse.move(x - half, y)
    await page.mouse.down()
    if (action === 'vertical') await page.mouse.move(x - half, y + 9)
    else {
      await page.mouse.move(action === 'midpoint' ? x : x + half, y)
      if (action === 'disabled') await expect(button).not.toHaveAttribute('data-sliding', '')
      else await expect(button).toHaveAttribute('data-sliding', '')
      if (action === 'reverse') await page.mouse.move(x - 2, y)
      if (action === 'escape') await page.keyboard.press('Escape')
      if (action === 'blur') await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    }
    await page.mouse.up()
    await expect(button, action).not.toHaveAttribute('data-sliding', '')
    await expect(button, action).not.toBeChecked()
    await expect.poll(async () => (await lens(button)).position).toBe('0')
  }
  const fan = panel.getByRole('switch', { name: 'Fan' })
  const { x, y, width, height } = (await fan.boundingBox())!
  await page.mouse.move(x + width / 2 - half, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x + width / 2 + half, y + height / 2)
  await expect(fan).not.toBeChecked()
  await page.mouse.up()
  await expect(fan).toBeChecked()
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
  test('Taps and swipes preserve the target and allow vertical scrolling', async ({
    page,
    browserName,
  }) => {
    await page.goto('/?lang=zh#/components/switch')
    const button = page.locator('[data-demo="switch"]').getByRole('switch', { name: '智能吸附' })
    await button.scrollIntoViewIfNeeded()
    await page.evaluate(() => document.fonts.ready)
    const box = (await button.boundingBox())!
    for (const checked of [false, true]) {
      await button.tap()
      await expect(button).toBeChecked({ checked })
      expect((await lens(button)).transform).toBe('none')
      expect(await button.boundingBox()).toEqual(box)
    }
    if (browserName === 'chromium') {
      await expect.poll(async () => (await lens(button)).opacity).toBe('0')
      const session = await page.context().newCDPSession(page)
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2
      const half = sizes[0].travel / 2
      const touch = (
        type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
        dx?: number,
        dy = 0,
      ) =>
        session.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: dx === undefined ? [] : [{ x: x + dx, y: y + dy }],
        })
      for (const end of ['touchCancel', 'touchEnd'] as const) {
        await touch('touchStart', half)
        await expect.poll(() => lens(button)).toMatchObject({ opacity: '1', transform: 'none' })
        await touch('touchMove', -half)
        await expect(button).toHaveAttribute('data-sliding', '')
        await expect(button).toBeChecked()
        await touch(end)
        await expect(button).not.toHaveAttribute('data-sliding', '')
        await expect(button).toBeChecked({ checked: end === 'touchCancel' })
        await expect.poll(() => lens(button)).toMatchObject({ opacity: '0', filter: 'none' })
      }
      await touch('touchStart', -half)
      for (const dy of [-12, -40, -80]) await touch('touchMove', -half, dy)
      await touch('touchEnd')
      await expect.poll(async () => (await button.boundingBox())!.y).toBeLessThan(box.y)
      await expect(button).not.toBeChecked()
      await session.detach()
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

for (const { slug } of sizes) {
  for (const cached of [false, true]) {
    test(`Hidden ${slug} ignores scripted clicks ${cached ? 'after' : 'before'} lens setup`, async ({
      page,
    }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto('/?lang=' + (slug === 'switch' ? 'en' : 'zh') + '#/components/' + slug)
      const button = page.locator('[data-demo="' + slug + '"] button.switch')
      await expect(button).toBeChecked()
      if (cached) {
        await button.click()
        await expect(button).not.toBeChecked()
        await expect(button).not.toHaveAttribute('data-pressing', '')
      }
      for (const hide of ['display', 'visibility'] as const) {
        const state = await button.evaluate(async (el: HTMLButtonElement, hide) => {
          const parent = el.parentElement!
          const previous = parent.style[hide]
          parent.style[hide] = hide === 'display' ? 'none' : 'hidden'
          el.click()
          const pressing = el.hasAttribute('data-pressing')
          await new Promise(requestAnimationFrame)
          parent.style[hide] = previous
          return {
            pressing,
            checked: el.getAttribute('aria-checked'),
            lens: !!el.style.getPropertyValue('--switch-lens'),
          }
        }, hide)
        expect(errors).toEqual([])
        expect(state).toEqual({ pressing: false, checked: String(!cached), lens: cached })
      }
      await button.evaluate((el: HTMLButtonElement) => el.click())
      await expect(button).toBeChecked({ checked: cached })
      await button.press('Space')
      await expect(button).toBeChecked({ checked: !cached })
      await expect(button).toBeFocused()
      expect(errors).toEqual([])
    })
  }
}
