import { expect, test, type Locator } from '@playwright/test'

const sizes = [
  { slug: 'switch', width: 48, height: 24, thumb: { width: 26, height: 18 }, travel: 16, markX: 10 },
  { slug: 'device-row', width: 44, height: 22, thumb: { width: 24, height: 16 }, travel: 14, markX: 9 },
] as const

function indicator(button: Locator) {
  return button.evaluate((el) => {
    const mark = getComputedStyle(el, '::after')
    if (mark.content === 'none' || mark.display === 'none' || mark.opacity === '0') return null
    const width = parseFloat(mark.width)
    const height = parseFloat(mark.height)
    return {
      width,
      height,
      x: parseFloat(mark.left) + width / 2,
      y: parseFloat(mark.top) + height / 2,
      color: mark.backgroundColor,
      opacity: mark.opacity,
    }
  })
}

async function expectFlatThumb(button: Locator) {
  const thumb = button.locator('span')
  await expect(thumb).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(thumb).toHaveCSS('background-image', 'none')
  await expect(thumb).toHaveCSS('box-shadow', 'none')
  expect(await thumb.evaluate((el) => getComputedStyle(el, '::after').content)).toMatch(
    /^(none|normal)$/,
  )
}

test('Regular and compact switches use a flat thumb and a single lime stroke when on', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const { slug, width, height, thumb: size, travel, markX } of sizes) {
    await page.goto('/?lang=en#/components/' + slug)
    const button = page.locator('[data-demo="' + slug + '"]').getByRole('switch')
    await button.scrollIntoViewIfNeeded()
    const box = (await button.boundingBox())!
    expect(box).toMatchObject({ width, height })
    const knob = button.locator('span')
    for (const on of [true, false]) {
      await page.mouse.move(0, 0)
      await expect(button).toBeChecked({ checked: on })
      await expect(button).toHaveCSS('background-color', on ? 'rgb(62, 65, 70)' : 'rgb(55, 57, 61)')
      await expect(button).toHaveCSS('background-image', 'none')
      await expect(button).toHaveCSS('box-shadow', 'none')
      await expect(knob).toHaveCSS('background-color', on ? 'rgb(227, 229, 233)' : 'rgb(152, 155, 161)')
      await expect
        .poll(() => indicator(button))
        .toEqual(
          on
            ? { width: 2, height: 8, x: markX, y: height / 2, color: 'rgb(212, 250, 134)', opacity: '1' }
            : null,
        )
      await expect
        .poll(async () => (await knob.boundingBox())!.x - box.x)
        .toBeCloseTo(3 + (on ? travel : 0))
      const thumb = (await knob.boundingBox())!
      expect(thumb).toMatchObject(size)
      expect(thumb.y - box.y).toBeCloseTo(3)
      expect(box.y + height - thumb.y - thumb.height).toBeCloseTo(3)
      const radius = size.height / 2
      const cap = on ? size.width - radius : radius
      expect(thumb.x + cap - box.x).toBeCloseTo(on ? width - height / 2 : height / 2)
      expect(thumb.y + radius - box.y).toBeCloseTo(height / 2)
      await button.hover()
      await page.mouse.down()
      await expectFlatThumb(button)
      await expect(button).toBeChecked({ checked: on })
      expect(await button.boundingBox()).toEqual(box)
      expect(await knob.boundingBox()).toEqual(thumb)
      await page.mouse.up()
      await expect(button).toBeChecked({ checked: !on })
    }
  }
})

test('The compact switch also accepts clicks above and below its painted track', async ({ page }) => {
  await page.goto('/?lang=en#/components/device-row')
  const button = page.locator('[data-demo="device-row"]').getByRole('switch')
  await button.scrollIntoViewIfNeeded()
  const { x, y, width, height } = (await button.boundingBox())!
  await page.mouse.click(x + width / 2, y - 8)
  await expect(button).not.toBeChecked()
  await page.mouse.click(x + width / 2, y + height + 8)
  await expect(button).toBeChecked()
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
    await expect(button).toHaveCSS('--progress', '0.5')
    await expectFlatThumb(button)
    expect(thumb.x + thumb.width / 2).toBeCloseTo(x)
    expect(await button.boundingBox()).toEqual(box)
    await page.mouse.move(x - 1, y)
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
    await expect.poll(async () => (await button.locator('span').boundingBox())!.x - box.x).toBeCloseTo(3)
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

test('Click, Space and Enter toggle immediately and retain keyboard focus', async ({ page }) => {
  await page.goto('/?lang=zh#/components/toggle')
  const panel = page.locator('[data-demo="toggle"]')
  const fan = panel.getByRole('switch', { name: '风扇' })
  const offline = panel.getByRole('switch', { name: '离线设备' })
  await fan.click()
  await expect(fan).toBeChecked()
  await fan.press('Space')
  await expect(fan).not.toBeChecked()
  await fan.press('Enter')
  await expect(fan).toBeChecked()
  await expect(fan).toBeFocused()
  await expect(offline).toBeDisabled()
  await offline.click({ force: true })
  await expect(offline).not.toBeChecked()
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
      const thumb = (await button.locator('span').boundingBox())!
      expect(thumb.x - box.x).toBeCloseTo(3 + (checked ? sizes[0].travel : 0))
      expect(thumb).toMatchObject(sizes[0].thumb)
      expect(await button.boundingBox()).toEqual(box)
    }
    if (browserName === 'chromium') {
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
        await expectFlatThumb(button)
        await touch('touchMove', -half)
        await expect(button).toHaveAttribute('data-sliding', '')
        await expect(button).toBeChecked()
        await touch(end)
        await expect(button).not.toHaveAttribute('data-sliding', '')
        await expect(button).toBeChecked({ checked: end === 'touchCancel' })
        const thumb = (await button.locator('span').boundingBox())!
        expect(thumb.x - box.x).toBeCloseTo(3 + (end === 'touchCancel' ? sizes[0].travel : 0))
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
    await expectFlatThumb(button)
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
  for (const toggled of [false, true]) {
    test(`Hidden ${slug} ignores scripted clicks ${toggled ? 'after' : 'before'} a visible toggle`, async ({
      page,
    }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto('/?lang=' + (slug === 'switch' ? 'en' : 'zh') + '#/components/' + slug)
      const button = page.locator('[data-demo="' + slug + '"] button.switch')
      await expect(button).toBeChecked()
      if (toggled) {
        await button.click()
        await expect(button).not.toBeChecked()
      }
      for (const hide of ['display', 'visibility'] as const) {
        const checked = await button.evaluate(async (el: HTMLButtonElement, hide) => {
          const parent = el.parentElement!
          const previous = parent.style[hide]
          parent.style[hide] = hide === 'display' ? 'none' : 'hidden'
          el.click()
          await new Promise(requestAnimationFrame)
          parent.style[hide] = previous
          return el.getAttribute('aria-checked')
        }, hide)
        expect(errors).toEqual([])
        expect(checked).toBe(String(!toggled))
      }
      await button.evaluate((el: HTMLButtonElement) => el.click())
      await expect(button).toBeChecked({ checked: toggled })
      await button.press('Space')
      await expect(button).toBeChecked({ checked: !toggled })
      await expect(button).toBeFocused()
      expect(errors).toEqual([])
    })
  }
}
