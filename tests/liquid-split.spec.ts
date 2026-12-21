import { expect, test, type Locator } from '@playwright/test'

async function expectSecondaryAction(toggle: Locator, action: Locator) {
  const colors = (button: Locator) =>
    button.evaluate(async (el) => {
      // Compare settled colors, including any hover transition.
      await Promise.allSettled(el.getAnimations().map((animation) => animation.finished))
      const { color, backgroundColor } = getComputedStyle(el)
      return { color, backgroundColor }
    })
  const [primary, secondary] = await Promise.all([colors(toggle), colors(action)])
  expect(secondary.color).not.toBe(primary.color)
  expect(secondary.backgroundColor).not.toBe(primary.backgroundColor)
}

test('Motion preview keeps one keyboard action in a stable slot and merges it on demand', async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/?lang=en#/basic/motion')
  await page.locator('.doc-card-caption[href="#/components/liquid-split"]').click()
  await expect(page.locator('.doc-trail a').last()).toHaveText('Motion')
  const demo = page.locator('[data-demo=liquid-split]')
  const toggle = demo.getByRole('button', { name: 'Split view' })
  const slot = demo.locator('.ev-liquid')
  const action = demo.getByRole('button', { name: 'Swap panes' })
  const layout = () => slot.evaluate((el: HTMLElement) => [el.offsetLeft, el.offsetWidth])

  await expect(slot).toHaveCSS('visibility', 'hidden')
  await expect(action).toHaveCount(0)
  const resting = await layout()
  expect(resting[1]).toBeGreaterThan(0)
  await toggle.press('Enter')
  await expect(slot).toHaveAttribute('data-motion', 'split')
  await expect(slot.locator('svg.ev-liquid-surface')).toHaveAttribute('aria-hidden', 'true')
  await expect(demo.locator('output')).toHaveText('2D left · 3D right')
  await expect(slot).not.toHaveAttribute('data-motion', /.+/)
  expect(await layout()).toEqual(resting)
  await expect(demo.getByRole('button')).toHaveCount(2)
  await expectSecondaryAction(toggle, action)
  await page.keyboard.press(
    browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab',
  )
  await expect(action).toBeFocused()
  await page.keyboard.press('Space')
  await expect(demo.locator('output')).toHaveText('3D left · 2D right')
  await action.hover()
  await expectSecondaryAction(toggle, action)
  await toggle.click()
  await expect(slot).toHaveAttribute('data-motion', 'merge')
  await expect(slot).toHaveJSProperty('inert', true)
  await expect(action).toHaveCount(0)
  await expect(slot).toHaveCSS('visibility', 'hidden')
  expect(await layout()).toEqual(resting)
})

test('Reversing a split and a merge leaves the latest selection in control', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.goto('/?lang=zh#/components/liquid-split')
  const demo = page.locator('[data-demo=liquid-split]')
  const toggle = demo.getByRole('button', { name: '分屏' })
  const slot = demo.locator('.ev-liquid')
  await toggle.focus()
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  await page.keyboard.press('Enter')
  await page.clock.runFor(192)
  await expect(slot).toHaveAttribute('data-motion', 'split')
  const bridge = slot.locator('svg.ev-liquid-surface path').last()
  await expect(bridge).toHaveAttribute('d', /^M[^M]+C/)
  const joined = await bridge.getAttribute('d')
  await page.keyboard.press('Enter')
  await expect(slot).toHaveAttribute('data-motion', 'merge')
  expect(await bridge.getAttribute('d')).toEqual(joined)
  await page.clock.runFor(80)
  expect(await bridge.getAttribute('d')).not.toEqual(joined)
  await expect(slot).toHaveJSProperty('inert', true)
  await page.keyboard.press('Enter')
  await page.clock.runFor(800)
  await expect(slot).not.toHaveAttribute('data-motion', /.+/)
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(toggle).toBeFocused()
  await expect(demo.getByRole('button', { name: '交换视图' })).toBeVisible()
})

test('A long frame on entry cannot skip the droplet neck', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const start = Date.now()
  await page.clock.install({ time: start })
  await page.goto('/?lang=en#/components/liquid-split')
  const demo = page.locator('[data-demo=liquid-split]')
  await demo.getByRole('button', { name: 'Split view' }).focus()
  await page.clock.pauseAt(start + 60_000)
  await page.keyboard.press('Enter')
  await page.clock.fastForward(280)
  await expect(demo.getByRole('button', { name: 'Swap panes' })).toBeEnabled()
  await page.clock.runFor(144)
  await expect(demo.locator('.ev-liquid-surface path').last()).toHaveAttribute('d', /^M[^M]+C/)
  await page.clock.runFor(400)
  await expect(demo.locator('.ev-liquid-surface')).toBeHidden()
})

test.describe('Touch with reduced motion', () => {
  test.use({
    viewport: { width: 320, height: 720 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  test('The droplet gives way to a usable button without moving the control row', async ({ page }) => {
    await page.goto('/?lang=zh#/components/liquid-split')
    const demo = page.locator('[data-demo=liquid-split]')
    const toggle = demo.getByRole('button', { name: '分屏' })
    const action = demo.getByRole('button', { name: '交换视图' })
    const slot = demo.locator('.ev-liquid')
    const before = await toggle.boundingBox()
    await toggle.tap()
    await expect(action).toBeVisible()
    await expect(slot.locator('svg.ev-liquid-surface')).toBeHidden()
    await expectSecondaryAction(toggle, action)
    expect(await toggle.boundingBox()).toEqual(before)
    expect(await demo.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    await action.tap()
    await expect(demo.locator('output')).toHaveText('左侧 3D · 右侧 2D')
    await toggle.tap()
    await expect(action).toHaveCount(0)
    await expect(slot).toHaveCSS('visibility', 'hidden')
    await expect(demo.locator('output')).toHaveText('单屏 · 2D')
  })
})

test('A fixed anchor only writes SVG geometry that changes during each motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const start = Date.now()
  await page.clock.install({ time: start })
  await page.goto('/?lang=en#/components/liquid-split')
  const demo = page.locator('[data-demo=liquid-split]')
  const toggle = demo.getByRole('button', { name: 'Split view' })
  await toggle.focus()
  await page.clock.pauseAt(start + 60_000)
  const stats = await demo.evaluateHandle((el) => {
    const group = el.querySelector('.ev-liquid-surface g')!
    const result = { writes: 0, unchanged: 0 }
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        result.writes++
        if (record.oldValue === (record.target as Element).getAttribute(record.attributeName!))
          result.unchanged++
      }
    })
    observer.observe(group, { attributes: true, attributeOldValue: true, subtree: true })
    return { observer, result }
  })
  for (const visible of [true, false]) {
    await page.keyboard.press('Enter')
    await page.clock.runFor(560)
    await expect(toggle).toHaveAttribute('aria-pressed', String(visible))
    await expect(demo.locator('.ev-liquid')).not.toHaveAttribute('data-motion', /.+/)
  }
  const { writes, unchanged } = await stats.evaluate(({ observer, result }) => {
    observer.disconnect()
    return result
  })
  await stats.dispose()
  console.log('Liquid split SVG writes', { writes, unchanged })
  expect(writes).toBeGreaterThan(0)
  // The merge may initialize all six attributes to the last split values once.
  expect(unchanged).toBeLessThanOrEqual(6)
})
