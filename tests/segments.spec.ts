import { expect, test, type Page } from '@playwright/test'

async function example(page: Page, lang: 'en' | 'zh') {
  await page.goto('/?lang=' + lang + '#/components/segments')
  const group = page.locator('[data-demo="segments"] .segments')
  await expect(group).toHaveAccessibleName(lang === 'en' ? 'View mode' : '视图模式')
  await expect(group).toHaveAttribute('data-indicator', '')
  await group.scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
  const buttons = group.getByRole('button')
  const layout = () =>
    buttons.evaluateAll((items) =>
      items.map((button) => {
        const { x, y, width, height } = button.getBoundingClientRect()
        return { x: x + width / 2, y: y + height / 2, width, height }
      }),
    )
  const boxes = await layout()
  const move = (index: number) => page.mouse.move(boxes[index].x, boxes[index].y)
  const selected = (index: number) => expect(buttons.nth(index)).toHaveAttribute('aria-pressed', 'true')
  return { group, buttons, boxes, layout, move, selected }
}

test('The glass follows a reversal across unequal buttons and commits only on release', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { group, boxes, layout, move, selected } = await example(page, 'en')
  expect(boxes[2].width).toBeLessThan(boxes[0].width)
  const bounds = await group.boundingBox()
  await move(0)
  await page.mouse.down()
  await expect(group).toHaveAttribute('data-pressing', '')
  const glass = () =>
    group.evaluate((el) => {
      const style = getComputedStyle(el, '::after')
      return { opacity: style.opacity, hit: style.pointerEvents, width: parseFloat(style.width) }
    })
  await expect.poll(glass).toMatchObject({ opacity: '1', hit: 'none' })
  await selected(1)
  await page.mouse.up()
  await selected(0)

  // Start on an unselected button. A synthetic click on it after the drag would undo the choice.
  await move(1)
  await page.mouse.down()
  await move(2)
  await expect(group).toHaveAttribute('data-sliding', '')
  const small = await glass()
  await move(0)
  await expect.poll(async () => (await glass()).width).toBeGreaterThan(small.width)
  await move(2)
  await selected(0)
  expect(await group.boundingBox()).toEqual(bounds)
  await page.mouse.up()
  await selected(2)
  await expect(group).not.toHaveAttribute('data-sliding', '')
  await expect(group).not.toHaveAttribute('data-pressing', '')
  await expect.poll(async () => (await glass()).opacity).toBe('0')
  await expect.poll(layout).toEqual(boxes)
})

test('Escape, focus loss and vertical movement cancel without selecting the pressed item', async ({
  page,
}) => {
  const { group, boxes, move, selected } = await example(page, 'zh')
  for (const reason of ['escape', 'blur', 'vertical']) {
    await move(0)
    await page.mouse.down()
    await expect(group).toHaveAttribute('data-pressing', '')
    if (reason === 'vertical') {
      await page.mouse.move(boxes[0].x, boxes[0].y + 12)
    } else {
      await move(2)
      await expect(group).toHaveAttribute('data-sliding', '')
      if (reason === 'escape') await page.keyboard.press('Escape')
      else await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    }
    await page.mouse.up()
    await expect(group).not.toHaveAttribute('data-sliding', '')
    await expect(group).not.toHaveAttribute('data-pressing', '')
    await selected(1)
  }
  await group.getByRole('button', { name: '分屏' }).click()
  await selected(2)
})

test('A disabled segment cannot start a gesture and can be crossed by drag and keyboard', async ({
  page,
}) => {
  const { group, buttons, move, selected } = await example(page, 'en')
  await buttons.first().click()
  await expect(group).not.toHaveAttribute('data-pressing', '')
  await buttons.nth(1).evaluate((el: HTMLButtonElement) => (el.disabled = true))
  await move(1)
  await page.mouse.down()
  await expect(group).not.toHaveAttribute('data-pressing', '')
  await page.mouse.up()
  await move(0)
  await page.mouse.down()
  await move(1)
  await page.mouse.up()
  await selected(0)
  await move(0)
  await page.mouse.down()
  await move(1)
  await move(2)
  await selected(0)
  await page.mouse.up()
  await selected(2)
  await buttons.last().press('ArrowLeft')
  await selected(0)
  await expect(buttons.first()).toBeFocused()
})

test.describe('Touch with reduced motion', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 720 },
    reducedMotion: 'reduce',
  })

  test('Repeated taps and interrupted swipes leave one selected button', async ({
    page,
    browserName,
  }) => {
    const { group, buttons, boxes, selected } = await example(page, 'zh')
    await buttons.last().tap()
    await selected(2)
    await buttons.first().tap()
    await selected(0)
    await expect(group.locator('[aria-pressed=true]')).toHaveCount(1)
    expect(
      await group.evaluate((el) => getComputedStyle(el, '::before').transitionProperty),
    ).not.toContain('transform')
    // Playwright exposes native multi-event swipes through Chromium's touch protocol.
    if (browserName === 'chromium') {
      const session = await page.context().newCDPSession(page)
      for (const type of ['touchCancel', 'touchEnd'] as const) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [boxes[0]] })
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [boxes[2]] })
        await expect(group).toHaveAttribute('data-sliding', '')
        await selected(0)
        await session.send('Input.dispatchTouchEvent', { type, touchPoints: [] })
        await expect(group).not.toHaveAttribute('data-sliding', '')
        await selected(type === 'touchEnd' ? 2 : 0)
      }
      // A vertical swipe over an unselected item scrolls the surrounding page.
      const top = (await group.boundingBox())!.y
      const { x, y } = boxes[0]
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      for (const distance of [12, 40, 80]) {
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x, y: y - distance }],
        })
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await expect.poll(async () => (await group.boundingBox())!.y).toBeLessThan(top)
      await expect(group).not.toHaveAttribute('data-pressing', '')
      await selected(2)
      await session.detach()
    }
  })
})
