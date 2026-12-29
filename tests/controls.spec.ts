import { expect, test, type Locator, type Page } from '@playwright/test'

async function example(page: Page, id: string) {
  await page.goto('/#/components/' + id)
  const stage = page.locator('.doc-demo [data-demo]')
  await expect(stage).toHaveAttribute('data-demo', id.split('/')[0])
  await page.evaluate(() => document.fonts.ready)
  return stage
}

test('A setting describes its keyboard switch even after toggling', async ({ page }) => {
  const stage = await example(page, 'switch')
  const toggle = stage.getByRole('switch')
  const hint = await stage.locator('small').innerText()
  await expect(toggle).toHaveAccessibleDescription(hint)
  await toggle.press('Space')
  await expect(toggle).not.toBeChecked()
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAccessibleDescription(hint)
})

test('Power controls and device lists share a glass icon in both power states', async ({ page }) => {
  const icon = (stage: Locator) =>
    stage.locator('.live-ic').evaluate((el) => {
      const css = getComputedStyle(el)
      return [
        css.width,
        css.height,
        css.borderRadius,
        css.backgroundImage,
        css.backgroundColor,
        css.color,
        css.boxShadow,
        getComputedStyle(el, '::after').borderRadius,
        getComputedStyle(el.querySelector('svg')!).strokeWidth,
      ]
    })
  const row = await example(page, 'device-row')
  const active = await icon(row)
  await row.getByRole('switch').click()
  await page.mouse.move(0, 0)
  await expect(row.locator('.live-ic')).toHaveAttribute('data-on', 'false')
  await row.locator('.live-ic').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  const inactive = await icon(row)
  expect(inactive[4]).not.toBe(active[4])
  const power = await example(page, 'power-row')
  expect(await icon(power)).toEqual(active)
  await power.getByRole('switch').press('Space')
  await page.mouse.move(0, 0)
  await power.getByRole('switch').blur()
  await expect.poll(() => icon(power)).toEqual(inactive)
})

test('Light colors and both material palettes select by ring only', async ({ page }) => {
  for (const id of ['tone-picker', 'swatches', 'swatches/custom']) {
    const stage = await example(page, id)
    const buttons = stage.locator('button[aria-pressed]')
    const selected = stage.locator('button[aria-pressed="true"]')
    await expect(selected).toHaveCount(1)
    await expect(selected.locator('svg')).toHaveCount(0)
    await buttons.last().press('Space')
    await expect(buttons.last()).toHaveAttribute('aria-pressed', 'true')
    await expect(selected).toHaveCount(1)
    await expect(selected).not.toHaveCSS('box-shadow', 'none')
    await expect(selected).toBeEmpty()
    if (id.startsWith('swatches')) {
      await expect(stage.locator('input[type=color]')).toHaveValue(
        (await selected.getAttribute('aria-label'))!.slice(-7),
      )
    }
  }
})

test('Segments text and icon examples share a single API and support keyboard selection', async ({
  page,
}) => {
  await page.goto('/#/components')
  await expect(page.locator('[data-demo=segments]')).toHaveCount(1)
  await page.goto('/#/components/segments/text')
  await expect(page.locator('.doc-demo-import code')).toHaveText("import { Segments } from '@eavilo/ui'")
  const group = page.locator('[data-demo=segments]')
  await expect(group).toHaveAttribute('data-variant', 'SegmentsText')
  await group.getByRole('button').first().press('End')
  await expect(group.getByRole('button').last()).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.doc-cases a').first().click()
  await group.getByRole('button').last().press('Home')
  await expect(group.getByRole('button').first()).toHaveAttribute('aria-pressed', 'true')
  await expect(group.locator('[aria-pressed=true]')).toHaveCount(1)
})

test('Temperature and zoom roll only changed places, reverse and rebound before settling', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const [id, before, after, oldDigit, newDigit] of [
    ['thermostat', '24°', '25°', '4', '5'],
    ['surface', '100%', '110%', '0', '1'],
  ]) {
    const stage = await example(page, id)
    const readout = stage.locator('.rolling-number')
    const animations = () => readout.evaluate((el) => el.getAnimations({ subtree: true }).length)
    await expect(readout).toHaveText(before)
    expect(await animations()).toBe(0)
    for (const direction of [1, -1]) {
      const result = await stage
        .getByRole('button')
        .nth(direction === 1 ? 1 : 0)
        .evaluate(async (button) => {
          ;(button as HTMLButtonElement).click()
          await new Promise(requestAnimationFrame)
          const reading = button.parentElement!.querySelector('.rolling-number')!
          const reels = Array.from(reading.querySelectorAll<HTMLElement>('[data-from]'))
          const reel = reels[0]
          const animation = reel.getAnimations()[0]
          animation.pause()
          const duration = Number(animation.effect!.getComputedTiming().duration)
          const positions = [0, 0.22, 0.61, 0.84].map((at) => {
            animation.currentTime = at * duration
            return (
              new DOMMatrixReadOnly(getComputedStyle(reel).transform).m42 /
              reel.getBoundingClientRect().height
            )
          })
          const faces = [reel.dataset.from, reel.dataset.digit]
          const total = reels.length
          animation.finish()
          return { positions, faces, total }
        })
      expect(result.total).toBe(1)
      expect(result.faces).toEqual(direction === 1 ? [oldDigit, newDigit] : [newDigit, oldDigit])
      const [start, middle, rebound, settle] = result.positions.map((n) => n * direction)
      expect(start).toBeCloseTo(1, 1)
      expect(middle).toBeGreaterThan(0.1)
      expect(middle).toBeLessThan(0.9)
      expect(rebound).toBeLessThan(-0.05)
      expect(settle).toBeGreaterThan(0)
      await expect.poll(animations).toBe(0)
      await expect(readout).toHaveText(direction === 1 ? after : before)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await stage.getByRole('button').last().click()
    await expect(readout).toHaveText(after)
    expect(await animations()).toBe(0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }
})

test('Reversals, fractional steps, carries and a width change settle without stale digits', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const [id, steps, expected] of [
    ['surface', '-++--', '90%'],
    ['rolling-number', '++-', '30%'],
    ['thermostat/step', '++-', '22.5°'],
  ]) {
    const stage = await example(page, id)
    const reading = stage.locator('.rolling-number')
    await stage.evaluate(async (el, steps) => {
      const buttons = el.querySelectorAll('button')
      for (const key of steps) {
        buttons[key === '+' ? 1 : 0].click()
        await new Promise(requestAnimationFrame)
      }
    }, steps)
    await expect(reading).toHaveText(expected)
    await expect.poll(() => reading.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
    await expect(reading.locator('[data-from]')).toHaveCount(0)
    expect(
      await reading
        .locator('[data-digit]')
        .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-digit')).join('')),
    ).toBe(expected.slice(0, -1))
  }
})

test('The filled slider maps the whole bar to brightness, including its icon and both ends', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const stage = await example(page, 'device-group')
  const field = stage.getByRole('slider', { name: '亮度' })
  const output = stage.locator('output')
  const bar = stage.locator('.filled-slider')
  await expect(field).toHaveValue('42')
  await expect(bar).toHaveCSS('border-radius', '16px')
  const { x, y, width, height } = (await field.boundingBox())!
  expect(height).toBeGreaterThanOrEqual(48)
  for (const next of [1, 8, 42, 78, 100, 0]) {
    await page.mouse.click(x + Math.max(1, Math.min(width - 1, (width * next) / 100)), y + height * 0.5)
    await expect(field).toHaveValue(String(next))
    await expect(output).toHaveText(next + '%')
    await expect(field).toHaveAttribute('aria-valuetext', next + '%')
    await expect(bar.locator('.level-reading[data-reading]')).toHaveAttribute('data-reading', next + '%')
    expect(
      await bar.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--slider-fraction'))),
    ).toBeCloseTo(next / 100)
  }
  await page.mouse.move(x + width * 0.13, y + height * 0.82)
  await page.mouse.down()
  await page.mouse.move(x + width * 0.86, y + height * 0.18, { steps: 6 })
  await expect(field).toHaveAttribute('data-dragging', '')
  await expect(field).toHaveValue('86')
  await page.mouse.move(x + width + 14, y + height / 2)
  await expect(field).toHaveValue('100')
  await page.mouse.move(x - 20, y + height / 2)
  await expect(field).toHaveValue('0')
  await page.mouse.up()
  await expect(field).not.toHaveAttribute('data-dragging', '')
  await field.press('ArrowRight')
  await expect(output).toHaveText('1%')
  await expect(bar).toHaveCSS('outline-style', 'solid')
  await field.press('End')
  await stage.getByRole('switch').click()
  await expect(field).toBeDisabled()
  await expect(output).toHaveText('0%')
  await page.mouse.click(x + width * 0.5, y + height * 0.5)
  await expect(output).toHaveText('0%')
  await stage.getByRole('switch').click()
  await expect(output).toHaveText('100%')
  const original = await example(page, 'slider/glass')
  await expect(original.locator('.filled-slider')).toHaveCount(0)
  await expect(original.getByRole('slider')).toBeVisible()
})

test('Right-to-left sliders fill from the right and move with the arrow keys', async ({ page }) => {
  const stage = await example(page, 'slider/direction')
  const glass = stage.locator('input.slider').first()
  const filled = stage.locator('.filled-slider')
  await expect(glass).toHaveCSS('direction', 'rtl')
  expect(
    await glass.evaluate((el) => getComputedStyle(el).getPropertyValue('--slider-direction').trim()),
  ).toBe('to left')
  await expect(filled.locator('.level-fill')).toHaveCSS('clip-path', /inset\(0(px)? 0(px)? 0(px)? 70%/)
  for (const input of [glass, filled.getByRole('slider')]) {
    await input.press('Home')
    await expect(input).toHaveValue('0')
    await input.press('ArrowLeft')
    await expect(input).toHaveValue('1')
    await input.press('ArrowRight')
    await expect(input).toHaveValue('0')
    const box = (await input.boundingBox())!
    await input.click({ position: { x: 1, y: box.height / 2 } })
    await expect(input).toHaveValue('100')
    await input.click({ position: { x: box.width - 1, y: box.height / 2 } })
    await expect(input).toHaveValue('0')
  }
})

test('Touch brightness stays readable and tappable in a narrow panel', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 710 },
    locale: 'zh-CN',
  })
  try {
    const stage = await example(page, 'device-group')
    const input = stage.getByRole('slider')
    await input.scrollIntoViewIfNeeded()
    const b = (await input.boundingBox())!
    for (const v of [15, 80, 42]) {
      await page.touchscreen.tap(b.x + (b.width * v) / 100, b.y + b.height * 0.6)
      await expect
        .poll(async () => Math.abs(Number(await input.inputValue()) - v))
        .toBeLessThanOrEqual(1)
      await expect(stage.locator('output')).toHaveText((await input.inputValue()) + '%')
    }
    expect(await stage.locator('.filled-slider').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(
      0,
    )
    await stage.locator('.tones button').last().tap()
    await expect(stage.locator('.tones button').last()).toBeEmpty()
  } finally {
    await page.close()
  }
})
