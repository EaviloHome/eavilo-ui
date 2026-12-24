import { test, expect, type Page } from '@playwright/test'
const stage = (page: Page) => page.locator('.doc-demo [data-demo]')
const open = async (page: Page, id: string) => {
  await page.goto('/#/components/' + id)
  await expect(stage(page)).toHaveAttribute('data-demo', id.split('/')[0])
}
const toggle = (page: Page) => stage(page).getByRole('switch')
const named = (page: Page, label: string) => page.getByRole('button', { name: label, exact: true })
test('Demo state is isolated. Reset and view changes keep native controls usable', async ({ page }) => {
  await page.goto('/')
  const light = page.locator('[data-demo=toggle] [role=switch]').first()
  await light.focus()
  await page.keyboard.press('Space')
  await expect(light).toHaveAttribute('aria-checked', 'false')
  await expect(
    page.locator('[data-demo=checkbox]').getByRole('checkbox', { name: '灯光' }),
  ).toBeChecked()
  const slider = page.locator('[data-demo=slider] input')
  await slider.fill('80')
  await expect(page.locator('[data-demo=slider] output')).toHaveText('80%')
  await named(page, '列表视图').click()
  await expect(slider).toHaveValue('80')
  await named(page, '重置示例').click()
  await expect(slider).toHaveValue('68')
  await expect(light).toHaveAttribute('aria-checked', 'true')
})
test('Choice and TreeItem keep selection exclusive and support keyboard activation', async ({
  page,
}) => {
  for (const id of ['choice', 'tree-item']) {
    await open(page, id)
    const items = stage(page).getByRole('button')
    await expect(items.nth(0)).toHaveAttribute('aria-pressed', 'true')
    await items.nth(1).focus()
    await page.keyboard.press('Enter')
    await expect(items.nth(1)).toHaveAttribute('aria-pressed', 'true')
    await expect(items.nth(0)).toHaveAttribute('aria-pressed', 'false')
    await expect(stage(page).locator('button[aria-pressed=true]')).toHaveCount(1)
    await named(page, '重置示例').click()
    await expect(items.nth(0)).toHaveAttribute('aria-pressed', 'true')
  }
})
test('Number field converts, clamps and reverts. Text fields commit only trimmed values', async ({
  page,
}) => {
  await open(page, 'num')
  const number = stage(page).getByRole('spinbutton')
  await expect(number).toHaveValue('2800')
  await number.fill('3200')
  await number.press('Enter')
  await expect(number).toHaveValue('3200')
  await number.fill('9000')
  await number.press('Tab')
  await expect(number).toHaveValue('6000')
  await number.fill('2200')
  await number.press('Escape')
  await expect(number).toHaveValue('6000')
  await number.fill('')
  await number.blur()
  await expect(number).toHaveValue('6000')
  await named(page, '重置示例').click()
  await expect(number).toHaveValue('2800')
  await open(page, 'num/angle')
  await number.fill('-195')
  await number.press('Enter')
  await expect(number).toHaveValue('-180')
  await open(page, 'text-field')
  const text = stage(page).getByRole('textbox')
  await text.fill('  温馨书房  ')
  await text.press('Enter')
  await expect(text).toHaveValue('温馨书房')
  await text.fill('改名')
  await text.press('Escape')
  await expect(text).toHaveValue('温馨书房')
})
test('Modal, popover and nonmodal panels restore keyboard focus to their initiating controls', async ({
  page,
}) => {
  await open(page, 'dialog')
  const opener = stage(page).getByRole('button')
  await opener.click()
  await expect(page.getByRole('dialog').getByRole('textbox')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(opener).toBeFocused()
  await opener.click()
  await page.getByRole('dialog').getByRole('textbox').fill('云栖公寓')
  await page.getByRole('dialog').getByRole('button', { name: '保存' }).click()
  await expect(opener).toHaveText('云栖公寓')
  await open(page, 'pop/dialog')
  const trigger = stage(page).locator('button[aria-expanded]')
  await trigger.click()
  await page.locator('.pop-menu button').click()
  await expect(page.getByRole('dialog').getByRole('textbox')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.keyboard.press('Escape')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toBeFocused()
  await open(page, 'focus-panel')
  const panel = stage(page).locator('aside')
  await stage(page).getByRole('button').first().click()
  await expect(panel).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(stage(page).getByRole('button')).toBeFocused()
})
test('A modal tooltip stays above the close button even outside the dialog bounds', async ({ page }) => {
  await open(page, 'dialog')
  const opener = stage(page).getByRole('button')
  await opener.click()
  const dialog = page.getByRole('dialog')
  const close = dialog.getByRole('button', { name: '关闭' })
  await close.hover()
  const tip = dialog.getByRole('tooltip')
  await expect(tip).toHaveText('关闭')
  await expect(close).toHaveAttribute('aria-describedby', (await tip.getAttribute('id'))!)
  const button = (await close.boundingBox())!
  const hint = (await tip.boundingBox())!
  expect(hint.x + hint.width / 2).toBeCloseTo(button.x + button.width / 2, 0)
  expect(hint.y + hint.height).toBeCloseTo(button.y - 8, 0)
  expect(await tip.evaluate((el) => el.matches(':popover-open'))).toBe(true)
  await close.click()
  await expect(page.getByRole('tooltip')).toHaveCount(0)
  await expect(opener).toBeFocused()
})
test('Tooltips respect delay, fast groups, keyboard focus, original descriptions and reduced motion', async ({
  page,
  browserName,
}) => {
  await open(page, 'icon')
  const icons = stage(page).getByRole('button')
  const first = icons.nth(0),
    second = icons.nth(1)
  await first.evaluate((el) => {
    const help = document.createElement('span')
    help.id = 'existing-label'
    help.hidden = true
    help.innerText = 'Help'
    document.body.append(help)
    el.setAttribute('aria-describedby', help.id)
  })
  await first.hover()
  const tip = page.getByRole('tooltip')
  await expect(tip).toHaveCount(0)
  await expect(tip).toContainText('选择', { timeout: 1800 })
  await expect(first).toHaveAttribute('aria-describedby', /^existing-label .+/)
  await second.hover()
  await expect(tip).toContainText('平移', { timeout: 380 })
  await expect(first).toHaveAttribute('aria-describedby', 'existing-label')
  await page.keyboard.press('Escape')
  await expect(tip).toHaveCount(0)
  await page.mouse.move(3, 3)
  await first.focus()
  // WebKit on macOS uses Option-Tab to include buttons in focus navigation.
  await page.keyboard.press(
    browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab',
  )
  await expect(second).toBeFocused()
  await expect(tip).toContainText('平移', { timeout: 380 })
  expect(await second.evaluate((b) => getComputedStyle(b).animationName)).toBe('none')
  await page.keyboard.press('Escape')
  await expect(tip).toHaveCount(0)
})
test('Pins, power and selected state are independent. Power changes never hit an API', async ({
  page,
}) => {
  const requests: string[] = []
  page.on('request', (r) => {
    if (['fetch', 'xhr', 'websocket'].includes(r.resourceType())) requests.push(r.url())
  })
  await open(page, 'device-pin/home')
  const pin = stage(page).locator('[data-pin="pin-2"]')
  await pin.click()
  await expect(pin).toHaveClass(/picked/)
  await expect(pin).toHaveAttribute('aria-current', 'true')
  const strokeWidths = await stage(page)
    .locator('[data-pin] svg')
    .evaluateAll((icons) => icons.map((icon) => getComputedStyle(icon).strokeWidth))
  expect(new Set(strokeWidths).size).toBe(1)
  await expect(toggle(page)).toHaveAttribute('aria-checked', 'false')
  await toggle(page).click()
  await expect(pin).toHaveClass(/on/)
  await stage(page).locator('[data-pin="pin-1"]').click()
  await expect(pin).not.toHaveClass(/picked/)
  await expect(pin).toHaveClass(/on/)
  await page.locator('[aria-controls="example-source"]').click()
  await expect(stage(page).locator('[data-pin="pin-1"]')).toHaveClass(/picked/)
  await named(page, '重置示例').click()
  await expect(pin).not.toHaveClass(/on/)
  await open(page, 'device-badge/size')
  await stage(page).getByRole('slider').fill('16')
  await expect(stage(page).locator('.plan-device svg')).toHaveCount(0)
  await stage(page).getByRole('slider').fill('17')
  await expect(stage(page).locator('.plan-device svg')).toHaveCount(1)
  expect(requests).toEqual([])
})
test('Lighting, scene state, thermostat limits, swatches and offline inspection respond to interaction', async ({
  page,
}) => {
  await open(page, 'device-group')
  const level = stage(page).getByRole('slider')
  await level.fill('43')
  await expect(stage(page).locator('output')).toHaveText('43%')
  await stage(page).locator('.tones button').last().click()
  await expect(stage(page).locator('.tones button').last()).toHaveAttribute('aria-pressed', 'true')
  await toggle(page).click()
  await expect(level).toBeDisabled()
  await expect(stage(page).locator('.tones button').last()).toBeDisabled()
  await open(page, 'thermostat/step')
  for (let i = 0; i < 4; i++) await named(page, '升温').click()
  await expect(named(page, '升温')).toBeDisabled()
  await expect(stage(page).locator('strong')).toHaveText('24°')
  await open(page, 'device-row/offline')
  await expect(toggle(page)).toBeDisabled()
  await stage(page).locator('.device-item').click()
  await expect(page.getByRole('dialog')).toContainText('设备离线')
  await page.keyboard.press('Escape')
  await open(page, 'scene-button')
  await named(page, '晚安').click()
  await expect(named(page, '晚安')).toHaveClass(/activated/)
  await open(page, 'swatches')
  await stage(page).locator('button').first().click()
  await expect(stage(page).locator('input[type="color"]')).toHaveValue('#e9e3d9')
  await open(page, 'toast/error')
  await named(page, '模拟失败').click()
  await expect(page.getByRole('alert')).toContainText('保存失败')
  await named(page, '重试').click()
  await expect(page.getByRole('alert')).toHaveCount(0)
})
test('Field errors stay associated with their inputs and clear when corrected', async ({ page }) => {
  await open(page, 'inline-error')
  const input = stage(page).getByRole('textbox')
  const error = stage(page).getByRole('alert')
  await expect(error).toHaveText('请填写设备名称。')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(input).toHaveAttribute('aria-describedby', (await error.getAttribute('id'))!)
  await input.fill('台灯')
  await expect(error).toHaveCount(0)
  await expect(input).toHaveAttribute('aria-invalid', 'false')
  await expect(input).not.toHaveAttribute('aria-describedby', /.+/)
})

test('Pop leaves the trigger visible by default and replaces it only when requested', async ({
  page,
}) => {
  await open(page, 'pop')
  const demo = stage(page)
  const trigger = demo.locator('button[aria-expanded]')
  const menu = demo.locator('.pop-menu')
  await trigger.press('Enter')
  await expect(trigger).toBeFocused()
  await expect(menu).toHaveAttribute('data-placement', 'below')
  const initial = (await trigger.boundingBox())!
  expect((await menu.boundingBox())!.y).toBeCloseTo(initial.y + initial.height + 8, 0)
  await trigger.click()
  await expect(menu).toBeHidden()

  await open(page, 'pop/replace')
  const slot = (await trigger.boundingBox())!
  await trigger.press('Enter')
  await expect(menu).toHaveAttribute('data-placement', 'replace')
  await expect(menu.getByRole('button').first()).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(demo.locator('.popover > :first-child')).toHaveCSS('opacity', '0')
  await expect(menu).toHaveCSS('clip-path', 'none')
  expect(await trigger.boundingBox()).toEqual(slot)
  const box = (await menu.boundingBox())!
  expect(box.y).toBeCloseTo(slot.y, 0)
  expect(box.x + box.width).toBeCloseTo(slot.x + slot.width, 0)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveText('阅读')
  await expect(menu).toBeHidden()
  await trigger.press('Space')
  await menu.getByRole('button', { name: '观影' }).press('Enter')
  await expect(trigger).toHaveText('观影')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(demo.locator('.popover > :first-child')).toHaveCSS('opacity', '1')
  await trigger.click()
  const outside = page.locator('.doc-demo [aria-controls="example-source"]')
  await outside.focus()
  await expect(menu).toBeHidden()
  await expect(outside).toBeFocused()
})

test('In-place Pop follows the start edge, escapes clipping and flips at the viewport edge', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 'menu-button')
  const demo = stage(page)
  const trigger = demo.locator('button[aria-expanded]')
  const menu = demo.locator('.pop-menu')
  await page.addStyleTag({
    content: '.doc-demo .popover { overflow: hidden; width: 240px }',
  })
  const before = (await trigger.boundingBox())!
  await page.setViewportSize({ width: 1440, height: Math.ceil(before.y + before.height + 12) })
  await trigger.press('Enter')
  await expect(menu).toHaveCSS('opacity', '1')
  const slot = (await trigger.boundingBox())!
  const box = (await menu.boundingBox())!
  expect(box.x).toBeCloseTo(slot.x, 0)
  expect(box.y + box.height).toBeCloseTo(slot.y + slot.height, 0)
  expect(box.y).toBeLessThan(slot.y)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Enter')
  await expect(menu.getByRole('button').first()).toBeFocused()
  await page.setViewportSize({ width: 360, height: 640 })
  await expect(menu).toBeInViewport({ ratio: 1 })
  await menu.getByRole('button').last().click()
  await expect(trigger).toHaveText('湖畔小屋')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.locator('h1').click()
  await expect(menu).toBeHidden()
})

test('Replacing a Select keeps its slot, skips disabled items, cancels and commits by keyboard', async ({
  page,
}) => {
  await open(page, 'select/replace')
  const demo = stage(page)
  const trigger = demo.getByRole('button', { name: '楼层 · 一层' })
  const picker = demo.getByRole('listbox')
  await trigger.focus()
  const slot = (await trigger.boundingBox())!
  await page.keyboard.press('ArrowDown')
  await expect(picker).toBeFocused()
  await expect(trigger).toHaveCSS('opacity', '0')
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  expect(await trigger.boundingBox()).toEqual(slot)
  const box = (await picker.boundingBox())!
  expect(
    Math.min(Math.abs(slot.y - box.y), Math.abs(slot.y + slot.height - box.y - box.height)),
  ).toBeLessThan(1)
  expect(box.x).toBeLessThanOrEqual(slot.x + 1)
  expect(box.x + box.width).toBeGreaterThanOrEqual(slot.x + slot.width - 1)
  const ground = picker.getByRole('option', { name: '一层' })
  const upper = picker.getByRole('option', { name: '二层' })
  await expect(ground).toHaveAttribute('aria-selected', 'true')
  await expect(picker.getByRole('option', { name: '屋顶' })).toBeDisabled()
  await page.keyboard.press('End')
  await expect(upper).toHaveAttribute('data-pointed', '')
  await expect(ground).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('ArrowDown')
  await expect(ground).toHaveAttribute('data-pointed', '')
  await page.keyboard.press('Escape')
  await expect(picker).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveCSS('opacity', '1')
  await trigger.click()
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Enter')
  await expect(demo.getByRole('button', { name: '楼层 · 二层' })).toBeFocused()
  await demo.getByRole('button').click()
  await page.keyboard.press('Tab')
  await expect(picker).toBeHidden()
  await expect(demo.getByRole('button')).not.toBeFocused()
})

test('An in-place menu follows a moving parent without resizing inside the observer', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 'select/replace')
  const trigger = stage(page).locator('.select-trigger')
  await trigger.evaluate(async (el: HTMLButtonElement) => {
    el.style.width = '240px'
    const entering = el.parentElement!.animate(
      [{ transform: 'translateY(-36px) scale(.9)' }, { transform: 'none' }],
      { duration: 300 },
    )
    el.click()
    await entering.finished
  })
  const menu = stage(page).getByRole('listbox')
  await expect(menu).toBeFocused()
  await expect
    .poll(async () => {
      const slot = (await trigger.boundingBox())!
      const popup = (await menu.boundingBox())!
      return Math.abs(slot.y - popup.y) + Math.abs(slot.width - popup.width)
    })
    .toBeLessThan(1)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  expect(errors).toEqual([])
})

test('A compact picker can reopen during exit, resize at the edge, and dismiss outside', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 'language/compact')
  const trigger = stage(page).locator('.language-trigger')
  const picker = stage(page).getByRole('listbox')
  await trigger.click()
  await expect(picker).toBeFocused()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Enter')
  await expect(picker).toBeFocused()
  await page.setViewportSize({ width: 375, height: 620 })
  await trigger.scrollIntoViewIfNeeded()
  await expect
    .poll(async () => {
      const b = await picker.boundingBox()
      return !!b && b.x >= 7 && b.x + b.width <= 368 && b.y >= 7 && b.y + b.height <= 613
    })
    .toBe(true)
  await page.locator('h1').click()
  await expect(picker).toBeHidden()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
})

test('Segments share one indicator and accept keyboard changes in both motion settings', async ({
  page,
}) => {
  await open(page, 'segments')
  const controls = stage(page).locator('.segments')
  const buttons = controls.getByRole('button')
  await expect(controls).toHaveAttribute('data-indicator', '')
  await buttons.nth(1).focus()
  await page.keyboard.press('ArrowRight')
  await expect(buttons.last()).toBeFocused()
  await expect(buttons.last()).toHaveAttribute('aria-pressed', 'true')
  const indicator = () =>
    controls.evaluate((group) => {
      const active = group.querySelector<HTMLElement>('[aria-pressed=true]')!
      const style = getComputedStyle(group, '::before')
      return {
        x: new DOMMatrixReadOnly(style.transform).m41,
        target: active.offsetLeft,
        width: parseFloat(style.width),
        expected: active.offsetWidth,
        transition: style.transitionProperty,
      }
    })
  const reduced = await indicator()
  expect(reduced.x).toBe(reduced.target)
  expect(reduced.transition).not.toContain('transform')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await expect(buttons.nth(1)).toBeFocused()
  await expect
    .poll(async () => {
      const pos = await indicator()
      return Math.abs(pos.x - pos.target) + Math.abs(pos.width - pos.expected)
    })
    .toBeLessThan(0.5)
  expect((await indicator()).transition).toContain('transform')
})

for (const [id, selector] of [
  ['icon', 'button svg'],
  ['scrollbar', '.numeric'],
]) {
  test(`Sweeping across ${id} reuses the hover query without opening a tip`, async ({ page }) => {
    await open(page, id)
    const targets = stage(page).locator(selector)
    expect(await targets.count()).toBeGreaterThan(1)
    const result = await targets.evaluateAll((nodes) => {
      const events = nodes.map((node, index) => {
        const next = nodes[(index + 1) % nodes.length]
        const options = { bubbles: true, pointerType: 'mouse' }
        return {
          node,
          next,
          leave: new PointerEvent('pointerout', { ...options, relatedTarget: next }),
          enter: new PointerEvent('pointerover', { ...options, relatedTarget: node }),
        }
      })
      function sweep() {
        const start = performance.now()
        for (let i = 0; i < 1000; i++) {
          const { node, next, leave, enter } = events[i % events.length]
          node.dispatchEvent(leave)
          next.dispatchEvent(enter)
        }
        nodes[1000 % nodes.length].dispatchEvent(
          new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' }),
        )
        return performance.now() - start
      }
      for (let i = 0; i < 3; i++) sweep()
      const times = Array.from({ length: 21 }, sweep).sort((a, b) => a - b)
      const original = window.matchMedia
      let queries = 0
      window.matchMedia = (query) => {
        if (query === '(hover:hover)') queries++
        return original.call(window, query)
      }
      try {
        sweep()
      } finally {
        window.matchMedia = original
      }
      return { queries, medianMs: times[10].toFixed(1), p95Ms: times[19].toFixed(1) }
    })
    console.log('Pointer sweep', id, result)
    expect(result.queries).toBe(0)
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  })
}

test('A pending hover tolerates a compact pin losing its hint on keyboard selection', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.clock.install()
  await open(page, 'device-pin/home')
  const pin = stage(page).locator('.pin.compact').nth(1)
  await pin.focus()
  await page.keyboard.press('Escape')
  await page.clock.runFor(500)
  await pin.hover()
  await expect(pin).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(pin).toHaveAttribute('aria-current', 'true')
  await expect(pin).not.toHaveAttribute('data-tip')
  await page.clock.runFor(550)
  await expect(page.getByRole('tooltip')).toHaveCount(0)
  await expect(pin).not.toHaveAttribute('aria-describedby')
  await expect(pin).toBeFocused()
  const next = stage(page).locator('.pin.compact').nth(2)
  await next.hover()
  await page.clock.runFor(550)
  await expect(page.getByRole('tooltip')).toHaveText((await next.getAttribute('aria-label'))!)
  expect(errors).toEqual([])
})

test('nested modal cancellation visits only the top dialog, preserving focus and edits', async ({
  page,
}) => {
  await open(page, 'dialog/confirm')
  const opener = stage(page).getByRole('button')
  await opener.click()
  const exit = named(page, '退出')
  const field = page.getByRole('textbox', { name: '备注内容' })
  await field.fill('请保留我的输入')
  for (const cancel of ['escape', 'button', 'backdrop']) {
    await exit.press('Enter')
    const modal = page.getByRole('dialog', { name: '放弃这条备注？' })
    await expect(modal).toBeVisible()
    if (cancel === 'escape') await page.keyboard.press('Escape')
    else if (cancel === 'backdrop') await page.mouse.click(5, 5)
    else await named(page, '继续编辑').click()
    await expect(modal).toHaveCount(0)
    await expect(exit).toBeFocused()
    await expect(field).toHaveValue('请保留我的输入')
  }
  await exit.click()
  await named(page, '放弃备注').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(opener).toBeFocused()
})
