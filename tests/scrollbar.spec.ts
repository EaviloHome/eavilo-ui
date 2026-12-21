import { expect, test, type Page } from '@playwright/test'

async function rooms(page: Page) {
  await page.goto('/?lang=zh#/components/scrollbar')
  const list = page.getByRole('region', { name: '房间面积' })
  await list.scrollIntoViewIfNeeded()
  const bar = list.locator('[data-axis=y]')
  await expect(bar).toBeVisible()
  return { list, bar, thumb: bar.locator('.ev-scrollbar-thumb') }
}

test('Show on viewport entry, expand near the edge and keep a captured drag visible outside', async ({
  page,
}) => {
  const { list, bar, thumb } = await rooms(page)
  const before = await list.evaluate((el) => ({
    width: el.clientWidth,
    borders: (el as HTMLElement).offsetWidth - el.clientWidth,
  }))
  expect(before.borders).toBe(2)
  await page.mouse.move(1, 1)
  await expect(bar).toHaveCSS('opacity', '0')
  await list.hover()
  await expect(bar).toHaveCSS('opacity', '1')
  const width = () => thumb.evaluate((el) => getComputedStyle(el, '::before').width)
  const track = () => bar.evaluate((el) => getComputedStyle(el, '::before').opacity)
  await expect.poll(width).toBe('4px')
  expect(await track()).toBe('0')
  await page.mouse.move(1, 1)
  await expect(bar).toHaveCSS('opacity', '0')
  const t = (await thumb.boundingBox())!
  const b = (await bar.boundingBox())!
  expect(t.height).toBeGreaterThanOrEqual(24)
  expect(t.height).toBeLessThanOrEqual(b.height * 0.6 + 0.1)
  const x = t.x + t.width / 2
  await page.mouse.move(x, t.y + t.height / 2)
  await expect(bar).toHaveCSS('opacity', '1')
  await expect.poll(width).toBe('8px')
  expect(await track()).toBe('1')
  await page.mouse.down()
  await expect(bar).toHaveAttribute('data-dragging', '')
  await expect
    .poll(() => thumb.evaluate((el) => getComputedStyle(el, '::before').backgroundColor))
    .toBe('rgb(111, 115, 122)')
  await page.mouse.move(x - 45, b.y + b.height + 20, { steps: 5 })
  await expect(bar).toHaveCSS('opacity', '1')
  await page.mouse.up()
  await expect(bar).not.toHaveAttribute('data-dragging', '')
  await expect(bar).toHaveCSS('opacity', '0')
  await expect
    .poll(() => list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight))
    .toBe(0)
  await expect
    .poll(async () => {
      const r = (await thumb.boundingBox())!
      return Math.abs(r.y + r.height - b.y - b.height)
    })
    .toBeLessThan(1)
  await list.press('Home')
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(0)
  await expect(bar).toHaveCSS('opacity', '1')
  await expect(bar).toHaveCSS('opacity', '0')
  expect(await list.evaluate((el) => el.clientWidth)).toBe(before.width)
})

test('Long and shrinking lists clamp thumb length and release the old scroll range', async ({
  page,
}) => {
  const { list, thumb, bar } = await rooms(page)
  await list.evaluate((el) => {
    const filler = document.createElement('div')
    filler.style.height = '3000px'
    el.prepend(filler)
  })
  await expect(thumb).toHaveCSS('height', '24px')
  await list.evaluate((el) => (el.scrollTop = el.scrollHeight))
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await expect(bar).toHaveCSS('opacity', '0')
  await list.evaluate((el) => {
    while (el.childElementCount > 2) el.firstElementChild?.remove()
  })
  await expect(bar).toBeHidden()
  expect(await list.evaluate((el) => [el.scrollTop, el.scrollHeight - el.clientHeight])).toEqual([0, 0])
})

test('The horizontal track follows the visible bottom of a nested wide table', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 770 })
  await page.goto('/?lang=en#/components/scrollbar/horizontal')
  const outer = page.getByRole('region', { name: 'Temperature log' })
  const inner = outer.getByRole('group')
  await outer.scrollIntoViewIfNeeded()
  const bar = inner.locator('[data-axis=x]')
  const vertical = outer.locator(':scope > .ev-scrollbars [data-axis=y]')
  await page.mouse.move(0, 0)
  await expect(bar).toHaveCSS('opacity', '1')
  await expect(vertical).toHaveCSS('opacity', '0')
  await inner.hover()
  await expect(vertical).toHaveCSS('opacity', '1')
  await page.mouse.move(0, 0)
  await expect(vertical).toHaveCSS('opacity', '0')
  await expect(bar).toHaveCSS('opacity', '1')
  const gap = () =>
    outer.evaluate(
      (el) =>
        el.getBoundingClientRect().bottom -
        el.querySelector('[role=group] [data-axis=x]')!.getBoundingClientRect().bottom,
    )
  for (const top of [0, 55, 200]) {
    await outer.evaluate((el, n) => {
      el.scrollTop = n
    }, top)
    await expect.poll(gap).toBeCloseTo(1, 0)
  }
  const t = (await bar.locator('.ev-scrollbar-thumb').boundingBox())!
  const b = (await bar.boundingBox())!
  expect(b.x + b.width).toBeLessThanOrEqual((await vertical.boundingBox())!.x + 0.5)
  await page.mouse.move(t.x + 10, t.y + 7)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width - 2, t.y - 20, { steps: 6 })
  await page.mouse.up()
  await expect
    .poll(() => inner.evaluate((el) => el.scrollWidth - el.scrollLeft - el.clientWidth))
    .toBe(0)
  await page.mouse.click(b.x + 4, b.y + 7)
  await expect.poll(() => inner.evaluate((el) => el.scrollLeft)).toBe(0)
  await page.mouse.click(b.x + b.width - 2, b.y + 7)
  await expect
    .poll(() => inner.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft))
    .toBe(0)
  expect(await outer.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('Top-layer pickers keep focus and their selected option when dragging the rail', async ({
  page,
}) => {
  await page.goto('/#/components/select/replace')
  const trigger = page.locator('[data-demo=select] .select-trigger')
  await page.addStyleTag({ content: '.select-popup.surface {max-height:100px !important}' })
  await trigger.click()
  const picker = page.getByRole('listbox')
  const bar = picker.locator('[data-axis=y]')
  await expect(bar).toBeVisible()
  const b = (await bar.boundingBox())!
  await page.mouse.click(b.x + 7, b.y + b.height - 8)
  await expect.poll(() => picker.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await expect(picker).toBeFocused()
  await expect(picker.getByRole('option', { selected: true })).toHaveText('一层')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('An entering panel realigns its rail after it clears a clipped edge', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { list, bar } = await rooms(page)
  await list.evaluate(async (el) => {
    const panel = el.parentElement!
    panel.style.overflow = 'hidden'
    const host = el as HTMLElement
    host.style.transform = 'translateX(12px)'
    void host.offsetWidth
    host.style.transition = 'transform 180ms ease'
    host.style.transform = 'none'
    // Force a measurement while the right edge is still clipped.
    host.append(document.createTextNode(''))
    await Promise.all(host.getAnimations().map((a) => a.finished))
  })
  await expect
    .poll(async () => {
      const host = (await list.boundingBox())!,
        track = (await bar.boundingBox())!
      return host.x + host.width - track.x - track.width
    })
    .toBeCloseTo(1, 0)
})

test('Touch scrolling leaves the edge available to the viewport', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 375, height: 760 },
  })
  try {
    const { list, bar } = await rooms(page)
    await expect(bar).toHaveCSS('pointer-events', 'none')
    await list.evaluate((el) => (el.scrollTop = 20))
    await expect(bar).toHaveCSS('opacity', '1')
    const box = (await bar.boundingBox())!
    await page.touchscreen.tap(box.x + 7, box.y + box.height - 12)
    expect(await list.evaluate((el) => el.scrollTop)).toBe(20)
    await expect(bar).toHaveCSS('opacity', '0')
  } finally {
    await page.close()
  }
})

test('Forced colors leaves native scrolling in charge', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Forced colors emulation is only supported in Chromium')
  const { list, bar } = await rooms(page)
  await page.emulateMedia({ forcedColors: 'active' })
  await expect(bar).toBeHidden()
  await expect(list).toHaveCSS('scrollbar-width', 'auto')
  await list.press('End')
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
})

test('Changing one row keeps the other resize observations intact', async ({ page }) => {
  const { list } = await rooms(page)
  const result = await list.evaluate(async (el) => {
    el.prepend(...Array.from({ length: 500 }, () => document.createElement('div')))
    await Promise.resolve()
    const row = document.createElement('div')
    async function batch() {
      for (let i = 0; i < 250; i++) {
        el.prepend(row)
        await Promise.resolve()
        row.remove()
        await Promise.resolve()
      }
    }
    // Time DOM edits and their MutationObserver microtasks without instrumenting the timed runs.
    for (let i = 0; i < 3; i++) await batch()
    const samples = []
    for (let i = 0; i < 11; i++) {
      const start = performance.now()
      await batch()
      samples.push(performance.now() - start)
    }
    const proto = ResizeObserver.prototype
    const { observe, unobserve } = proto
    let added = 0,
      removed = 0
    proto.observe = function (target, options) {
      added++
      observe.call(this, target, options)
    }
    proto.unobserve = function (target) {
      removed++
      unobserve.call(this, target)
    }
    try {
      await batch()
    } finally {
      Object.assign(proto, { observe, unobserve })
    }
    return { added, removed, medianMs: samples.sort((a, b) => a - b)[5] }
  })
  console.log('Scrollbar row changes', result)
  expect(result.added).toBe(250)
  expect(result.removed).toBe(250)
})

test('Reordered rows and a new clipping parent keep tracking size changes', async ({ page }) => {
  const { list, bar, thumb } = await rooms(page)
  const settle = () =>
    page.evaluate(
      () =>
        new Promise<void>((done) => {
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => done())))
        }),
    )
  await list.evaluate((el) => {
    const row = document.createElement('div')
    const removed = document.createElement('div')
    el.prepend(row, removed, document.createTextNode(''))
    removed.remove()
    el.children[1].after(row)
  })
  await settle()
  await list.evaluate((el) => {
    const row = el.children[1] as HTMLElement
    row.style.height = '3000px'
  })
  await expect(thumb).toHaveCSS('height', '24px')
  await list.evaluate((el) => {
    const parent = document.createElement('div')
    parent.style.cssText = 'overflow:hidden;height:120px'
    el.before(parent)
    parent.append(el)
    el.append(document.createComment('update'))
  })
  await settle()
  await expect(bar).toHaveCSS('height', '110px')
  await list.evaluate((el) => {
    el.parentElement!.style.height = '70px'
  })
  await expect(bar).toHaveCSS('height', '61px')
})
