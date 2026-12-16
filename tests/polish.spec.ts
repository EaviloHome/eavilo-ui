import { expect, test, type Locator, type Page } from '@playwright/test'

async function demo(page: Page, route: string) {
  await page.goto('/#/components/' + route)
  const stage = page.locator('.doc-demo [data-demo]')
  await expect(stage).toHaveAttribute('data-demo', route.split('/')[0])
  return stage
}

const overflow = (menu: Locator) =>
  menu.evaluate((el) => [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight])

test('Short menus fit their glass shell throughout the opening motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const route of ['language', 'language/compact', 'select/replace', 'menu-button', 'pop']) {
    const stage = await demo(page, route)
    await stage.locator('button').first().click()
    const menu = stage.locator('.pop-menu,.select-popup')
    await expect(menu).toBeVisible()
    expect(await overflow(menu), route).toEqual([0, 0])
    await menu.locator('button,[role=option]').last().hover()
    await expect(menu).toHaveCSS('opacity', '1')
    expect(await overflow(menu), route).toEqual([0, 0])
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  }
})

test('A constrained listbox still scrolls vertically to reach the last language', async ({ page }) => {
  const stage = await demo(page, 'language')
  await page.addStyleTag({ content: '.select-popup.surface {max-height:64px !important}' })
  const trigger = stage.locator('button').first()
  await trigger.click()
  const menu = stage.getByRole('listbox')
  await menu.press('End')
  await expect.poll(() => menu.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  expect((await overflow(menu))[0]).toBe(0)
  await expect(menu.getByRole('option').last()).toBeInViewport({ ratio: 0.95 })
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('Text, multiline and numeric fields share one fine focus border', async ({ page }) => {
  for (const route of ['input', 'text-field', 'textarea', 'num']) {
    const stage = await demo(page, route)
    const input = stage.locator('input,textarea').first()
    const frame = route === 'num' ? stage.locator('.numeric-field > span').last() : input
    await input.focus()
    await input.hover()
    await expect(frame).toHaveCSS('border-top-color', 'rgb(255, 222, 173)')
    await expect(frame).toHaveCSS('border-top-width', '1px')
    await expect(frame).toHaveCSS('border-radius', '12px')
    await expect(frame).toHaveCSS('box-shadow', 'none')
    await expect(input).toHaveCSS('outline-style', 'none')
    if (route === 'num') {
      await expect(input).toHaveCSS('border-top-width', '0px')
      await expect(input).toHaveCSS('box-shadow', 'none')
    }
  }
})

test('Pill actions keep their curves and size on hover and selection', async ({ page }) => {
  const shape = (el: Locator) =>
    el.evaluate((node) => {
      const style = getComputedStyle(node)
      return [style.borderRadius, style.getPropertyValue('corner-shape'), style.height]
    })
  for (const route of ['dialog-actions', 'tips']) {
    const stage = await demo(page, route)
    const plain = stage.locator('.btn.plain')
    const target = stage.locator('.btn:not(.plain)')
    const curve = await shape(target)
    await plain.hover()
    expect(await shape(plain)).toEqual(curve)
    if (route === 'tips') {
      const tab = stage.getByRole('button', { name: '3D' })
      const width = await tab.evaluate((n) => n.getBoundingClientRect().width)
      await tab.click()
      expect(await shape(tab)).toEqual(curve)
      expect(await tab.evaluate((n) => n.getBoundingClientRect().width)).toBe(width)
    }
  }
})

test('Switch has a plain thumb, zoom keeps its plus, active icons keep a fine stroke', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const sw = (await demo(page, 'switch')).getByRole('switch')
  await expect(sw).toHaveAttribute('aria-checked', 'true')
  await expect(sw.locator('svg')).toHaveCount(0)
  await sw.press('Space')
  await expect(sw).toHaveAttribute('aria-checked', 'false')
  const zoom = await demo(page, 'surface')
  const plus = zoom.locator('.lucide-plus')
  await plus.hover()
  expect(await overflow(zoom.locator('.surface'))).toEqual([0, 0])
  await page.mouse.down()
  await expect(plus).toHaveCSS('rotate', 'none')
  await page.mouse.up()
  await expect(zoom.locator('output')).toHaveText('110%')
  const tool = (await demo(page, 'icon')).getByRole('button').nth(1)
  await expect(tool.locator('svg')).toHaveCSS('stroke-width', '1.3px')
  await tool.click()
  await expect(tool).toHaveAttribute('aria-pressed', 'true')
  await expect(tool.locator('svg')).toHaveCSS('stroke-width', '1.3px')
})

test('The recovered action stays at the centre of the stage', async ({ page }) => {
  const stage = await demo(page, 'failed')
  await stage.getByRole('button').click()
  const button = stage.getByRole('button', { name: '已恢复，重置演示' })
  await expect(button).toBeVisible()
  const d = await stage.boundingBox()
  const b = await button.boundingBox()
  expect(Math.abs(b!.x + b!.width / 2 - d!.x - d!.width / 2)).toBeLessThan(2)
  expect(Math.abs(b!.y + b!.height / 2 - d!.y - d!.height / 2)).toBeLessThan(2)
  await button.click()
  await expect(button).toHaveCount(0)
})

test('Power and selection are independent on a plan and use the same disc in 3D', async ({ page }) => {
  const stage = await demo(page, 'device-badge/plan')
  const device = stage.locator('.plan-device').nth(1)
  await device.press('Enter')
  await expect(device).toHaveAttribute('aria-pressed', 'true')
  await expect(device).not.toHaveClass(/\bon\b/)
  await stage.getByRole('switch').click()
  await expect(device).toHaveClass(/\bon\b/)
  await stage.locator('.plan-device').first().press('Space')
  await expect(device).toHaveAttribute('aria-pressed', 'false')
  await expect(device).toHaveClass(/\bon\b/)
  await expect(stage.locator('.chosen .badge-disc')).toHaveCount(1)
  const pins = (await demo(page, 'device-pin')).locator('.pin')
  await pins.first().click()
  await expect(pins.first()).toHaveAttribute('aria-current', 'true')
  await expect(pins.first().locator('.badge-disc')).toHaveCount(1)
  await expect(pins.first().locator('.badge-halo')).toHaveCSS('stroke', 'rgb(250, 251, 255)')
})

test('Only a changed temperature bounces, respecting reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const stage = await demo(page, 'thermostat')
  const readout = stage.locator('strong')
  await expect(readout).toHaveText('24°')
  await expect.poll(() => readout.evaluate((el) => el.getAnimations().length)).toBe(0)
  const step = (index: number) =>
    stage
      .getByRole('button')
      .nth(index)
      .evaluate(async (button) => {
        ;(button as HTMLButtonElement).click()
        await new Promise(requestAnimationFrame)
        return button
          .parentElement!.querySelector('strong')!
          .getAnimations()
          .map((a) => (a.effect as KeyframeEffect).getKeyframes().length)
      })
  expect(await step(1)).toEqual([4])
  await expect(readout).toHaveText('25°')
  expect(await step(0)).toEqual([4])
  await expect(readout).toHaveText('24°')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await step(1)).toEqual([])
  await expect(readout).toHaveText('25°')
})

test('The slider reveals the track on a tap and a drag, with native endpoints and keys', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const slider = (await demo(page, 'range-field')).getByRole('slider')
  const property = (name: string) =>
    slider.evaluate((el, key) => getComputedStyle(el).getPropertyValue(key).trim(), name)
  const box = (await slider.boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.click(box.x + box.width * 0.25, y)
  expect(Number(await property('--thumb-scale'))).toBeGreaterThan(1.5)
  await expect.poll(() => property('--thumb-blur')).toBe('0px')
  await page.mouse.down()
  await expect(slider).toHaveAttribute('data-pressing', '')
  expect(Number(await property('--thumb-scale'))).toBeGreaterThan(1.5)
  expect(await property('--thumb-blur')).toBe('1.5px')
  await page.mouse.move(box.x + box.width - 1, y, { steps: 5 })
  await expect(slider).toHaveValue('100')
  expect(await property('--slider-fraction')).toBe('1')
  await page.mouse.move(box.x + 1, y, { steps: 5 })
  await page.mouse.up()
  await expect(slider).toHaveValue('0')
  await expect.poll(() => property('--thumb-blur')).toBe('0px')
  expect(await property('--slider-fraction')).toBe('0')
  expect(await slider.boundingBox()).toEqual(box)
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.down()
  expect(await property('--thumb-scale')).toBe('1')
  await page.mouse.up()
})

test('A touch drag keeps the glass lens until its own pointer ends or is cancelled', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const slider = (await demo(page, 'range-field')).getByRole('slider')
  const pointer = { pointerId: 6, pointerType: 'touch', button: 0, isPrimary: true }
  const scale = () =>
    slider.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--thumb-scale')))
  await slider.dispatchEvent('pointerdown', pointer)
  // Let the quick-tap animation finish without setting the mouse :active state.
  await page.waitForTimeout(350)
  await page.locator('body').dispatchEvent('pointerup', { ...pointer, pointerId: 7 })
  expect(await scale()).toBeGreaterThan(1.5)
  await page.locator('body').dispatchEvent('pointerup', pointer)
  expect(await scale()).toBe(1)
  await slider.dispatchEvent('pointerdown', pointer)
  await slider.dispatchEvent('pointercancel', pointer)
  expect(await scale()).toBe(1)
  await slider.dispatchEvent('pointerdown', pointer)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  expect(await scale()).toBe(1)
})
