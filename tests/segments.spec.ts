import { expect, test, type Locator, type Page } from '@playwright/test'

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

test('The selection uses lime text and icons on translucent white with no border', async ({ page }) => {
  const { group, buttons } = await example(page, 'zh')
  const lime = 'rgb(212, 250, 134)'
  const checkSelection = async (name: string) => {
    const active = group.getByRole('button', { name, pressed: true })
    await expect(active).toBeVisible()
    await expect(group).not.toHaveAttribute('data-pressing', '')
    await expect(active).toHaveCSS('color', lime)
    await expect(active.locator('svg')).toHaveCSS('stroke', lime)
    await expect(active).toHaveCSS('mix-blend-mode', 'normal')
    const others = group.getByRole('button', { pressed: false })
    await expect(others).toHaveCount(2)
    for (const button of await others.all()) {
      await expect(button).not.toHaveCSS('color', lime)
      await expect(button.locator('svg')).not.toHaveCSS('stroke', lime)
    }

    // Sample the color channels directly across browser serialization formats.
    const plate = await group.evaluate((el) => {
      const style = getComputedStyle(el, '::before')
      const ctx = document.createElement('canvas').getContext('2d')!
      ctx.fillStyle = style.backgroundColor
      ctx.fillRect(0, 0, 1, 1)
      return {
        rgba: Array.from(ctx.getImageData(0, 0, 1, 1).data),
        border: style.borderWidth,
        shadow: style.boxShadow,
      }
    })
    expect(plate.rgba.slice(0, 3)).toEqual([255, 255, 255])
    expect(plate.rgba[3]).toBeGreaterThan(0)
    expect(plate.rgba[3]).toBeLessThan(255)
    expect(plate.border).toBe('0px')
    expect(plate.shadow).toBe('none')
  }
  await checkSelection('3D')
  await buttons.last().click()
  await checkSelection('分屏')
})

test('Pressing 3D keeps the icon and label out of the top and bottom edges', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const start = Date.now()
  await page.clock.install({ time: start })
  const { group, buttons, move } = await example(page, 'zh')
  await page.clock.pauseAt(start + 60_000)
  const clip = (await buttons.nth(1).boundingBox())!
  const checkInk = async (firstFrame: boolean) => {
    // The clock controls the hold timer, but CSS transitions run on the document timeline.
    await group.evaluate((el, first) => {
      for (const animation of el.getAnimations({ subtree: true })) {
        if (first) {
          animation.pause()
          animation.currentTime = 0
        } else animation.finish()
      }
    }, firstFrame)
    const png = await page.screenshot({ clip, scale: 'css' })
    const ink = await page.evaluate(async (src) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + src
      await image.decode()
      const { width, height } = image
      const ctx = document.createElement('canvas').getContext('2d')!
      ctx.drawImage(image, 0, 0)
      const { data } = ctx.getImageData(0, 0, width, height)
      const counts = { icon: 0, text: 0, edges: 0 }
      for (let p = 0; p < data.length; p += 4) {
        if (data[p + 1] - data[p + 2] < 45) continue
        const y = Math.floor(p / 4 / width)
        if (y < 5 || y >= height - 5) counts.edges++
        else if ((p / 4) % width < width / 2) counts.icon++
        else counts.text++
      }
      return counts
    }, png.toString('base64'))
    expect(ink.icon).toBeGreaterThan(20)
    expect(ink.text).toBeGreaterThan(20)
    expect(ink.edges).toBe(0)
  }
  await move(1)
  await page.mouse.down()
  await checkInk(true)
  await checkInk(false)
  await page.clock.runFor(350)
  await checkInk(true)
  await checkInk(false)
  await page.mouse.up()
  await page.clock.runFor(250)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.down()
  await checkInk(true)
  await page.mouse.up()
})

test('Glass grows less for a tap than for a hold or drag', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const start = Date.now()
  await page.clock.install({ time: start })
  const { group, boxes, move, selected } = await example(page, 'zh')
  await page.clock.pauseAt(start + 60_000)
  // The clock controls the gesture timers. Read CSS targets without waiting for interpolation.
  await page.addStyleTag({ content: '.segments::after { transition: none !important }' })
  const expectGlass = async (index: number, extra: number) => {
    const glass = await group.evaluate((el, i) => {
      const button = el.children[i] as HTMLElement
      const { width, height, opacity } = getComputedStyle(el, '::after')
      return {
        width: parseFloat(width) - button.offsetWidth,
        height: parseFloat(height) - button.offsetHeight,
        opacity,
      }
    }, index)
    expect(glass).toEqual({ width: extra, height: extra, opacity: extra ? '1' : '0' })
  }

  await move(2)
  await page.mouse.down()
  await expectGlass(2, 6)
  await selected(1)
  await page.mouse.up()
  await selected(2)
  // Changing the selection on release must not turn this into a tap on the current item.
  await expectGlass(2, 6)
  await page.clock.runFor(250)
  await expectGlass(2, 0)

  // Releasing just before the threshold must cancel the pending hold during the feedback.
  await page.mouse.down()
  await page.clock.runFor(300)
  await page.mouse.up()
  await page.clock.runFor(60)
  await expectGlass(2, 3)
  await page.clock.runFor(250)
  await expectGlass(2, 0)

  await page.mouse.down()
  await expectGlass(2, 3)
  await page.clock.runFor(349)
  await expectGlass(2, 3)
  const rail = group.locator('.ev-segment-rail')
  await expect(rail).toBeHidden()
  await page.clock.runFor(1)
  await expectGlass(2, 13)
  await expect(rail).toBeVisible()
  await page.mouse.up()
  await page.clock.runFor(250)
  await expectGlass(2, 0)
  await expect(rail).toBeHidden()

  await move(1)
  await page.mouse.down()
  // Drag past the first button's center so fractional layout cannot interpolate its width.
  await page.mouse.move(boxes[0].x - 4, boxes[0].y)
  await expectGlass(0, 13)
  await selected(2)
  await page.mouse.up()
  await selected(0)
  await page.clock.runFor(400)
  await expectGlass(0, 0)
})

async function dragRail(page: Page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { group, boxes, move } = await example(page, 'zh')
  const middle = (boxes[0].x + boxes[1].x) / 2
  await move(1)
  await page.mouse.down()
  await page.mouse.move(middle, boxes[1].y)
  const bounds = (await group.boundingBox())!
  return { group, bounds, centers: [middle - bounds.x, boxes[2].x - bounds.x] }
}

async function railBands(group: Locator, centers: number[], scale: 'css' | 'device' = 'css') {
  const png = await group.screenshot({ animations: 'disabled', scale })
  return group.evaluate(
    async (_, { src, centers, scale }) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + src
      await image.decode()
      const ctx = document.createElement('canvas').getContext('2d')!
      ctx.canvas.width = image.width
      ctx.canvas.height = image.height
      ctx.drawImage(image, 0, 0)
      // Sample 9 CSS pixels to average out individual dots in the background.
      const ratio = scale === 'device' ? devicePixelRatio : 1
      const width = 9 * ratio
      return centers.map((x) => {
        const { data } = ctx.getImageData((Math.round(x) - 4) * ratio, 0, width, image.height)
        return [false, true].map((bottom) => {
          return Array.from({ length: 7 * ratio }, (_, i) => {
            const y = bottom ? image.height - 1 - i : i
            let sum = 0
            for (let j = 0; j < width; j++) sum += data[4 * (width * y + j) + 1]
            return sum / width
          })
        })
      })
    },
    { src: png.toString('base64'), centers, scale },
  )
}

test('Both edges of the track bend inward only beneath the moving glass', async ({ page }) => {
  const { group, bounds, centers } = await dragRail(page)
  const bands = await railBands(group, centers)
  for (const side of [0, 1]) {
    const inside = bands[0][side]
    const outside = bands[1][side]
    // A fractional crop may include an extra background row. Locate the
    // actual rail outside the lens, then check the same row under the lens.
    const edge = outside[0] > outside[1] ? 0 : 1
    expect(outside[edge]).toBeGreaterThan(Math.max(...outside.slice(edge + 2)) + 5)
    expect(Math.max(...inside.slice(edge + 2))).toBeGreaterThan(inside[edge] + 5)
  }
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect(group.locator('.ev-segment-rail')).toBeHidden()
  expect(await group.boundingBox()).toEqual(bounds)
})

test.describe('Rail smoothing', () => {
  test.use({ deviceScaleFactor: 2 })

  test('Both bends soften while the middle and exposed track stay sharp', async ({ page }) => {
    const { group, bounds, centers } = await dragRail(page)
    const path = group.locator('.ev-segment-rail path')
    // At 55% coverage the two bends flank a sharp horizontal section.
    const offset = bounds.height / 3
    const samples = [centers[0] - offset, centers[0] + offset, ...centers]
    const soft = await railBands(group, samples, 'device')
    const saved = await path.evaluate((el: SVGPathElement) => {
      const filter = el.style.filter
      el.style.filter = 'none'
      return filter
    })
    const sharp = await railBands(group, samples, 'device')
    await path.evaluate((el: SVGPathElement, filter) => (el.style.filter = filter), saved)
    await page.mouse.up()

    for (const [position, bands] of soft.entries()) {
      for (const [side, rows] of bands.entries()) {
        const reference = sharp[position][side]
        const gain = rows.map((value, i) => value - reference[i])
        if (position < 2) {
          // Skip the outer rim. Softening redistributes light to nearby rows.
          const peak = reference.indexOf(Math.max(...reference.slice(3)), 3)
          expect(reference[peak] - Math.max(...rows.slice(3))).toBeGreaterThan(2)
          expect(Math.max(...gain.slice(peak - 2, peak + 3))).toBeGreaterThan(1.5)
        } else {
          expect(Math.max(...gain.map(Math.abs))).toBeLessThan(1)
        }
      }
    }
  })
})

test('Dragging between segments tints only the text and icons under the glass', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { group, buttons, boxes, move } = await example(page, 'zh')
  await move(1)
  await page.mouse.down()
  await page.mouse.move((boxes[0].x + boxes[1].x) / 2, boxes[1].y)
  await expect(group).toHaveAttribute('data-sliding', '')
  await expect(group.getByRole('button', { pressed: true })).toHaveAccessibleName('3D')
  // Only the rim and shadow sit above the refracted ink. No surface highlights or fill.
  const surface = await group.evaluate((el) => {
    const style = getComputedStyle(el, '::after')
    return { fill: style.backgroundColor, light: style.backgroundImage, shadow: style.boxShadow }
  })
  expect(surface.fill).toBe('rgba(0, 0, 0, 0)')
  expect(surface.light).toBe('none')
  expect(surface.shadow).not.toBe('none')
  for (const index of [0, 1]) {
    const png = await buttons.nth(index).screenshot({ animations: 'disabled', scale: 'css' })
    const pixels = await page.evaluate(
      async ({ src, index }) => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + src
        await image.decode()
        const { width, height } = image
        const ctx = document.createElement('canvas').getContext('2d')!
        ctx.drawImage(image, 0, 0)
        const { data } = ctx.getImageData(0, height / 4, width, height / 2)
        const counts = {
          limeInside: 0,
          darkInside: 0,
          neutralOutside: 0,
          limeOutside: 0,
          rim: 0,
          fringe: 0,
        }
        // Mirror the two buttons, checking the curved band separately.
        for (let p = 0; p < data.length; p += 4) {
          const x = ((p / 4) % width) / width
          const distance = index ? x : 1 - x
          const [r, g, b] = data.subarray(p, p + 3)
          const lime = g > 130 && g - b > 45 && r - b > 25
          // Lime has G >= R >= B. Allow small deviations on neutral and antialiased edges.
          if (r - g > 16 || b - r > 16) counts.fringe++
          // Refraction pulls the 2 into the otherwise empty gap after its icon.
          if (!index && x >= 0.44 && x < 0.5 && lime) counts.rim++
          if (distance < 0.43) {
            if (lime) counts.limeInside++
            if (g < 110 && Math.max(r, g, b) - Math.min(r, g, b) < 20) counts.darkInside++
          }
          if (distance > 0.67) {
            if (lime) counts.limeOutside++
            if (g > 130 && Math.abs(g - b) < 20) counts.neutralOutside++
          }
        }
        return counts
      },
      { src: png.toString('base64'), index },
    )
    expect(pixels.limeInside).toBeGreaterThan(5)
    expect(pixels.darkInside).toBeGreaterThan(pixels.limeInside)
    expect(pixels.neutralOutside).toBeGreaterThan(5)
    expect(pixels.limeOutside).toBe(0)
    expect(pixels.fringe).toBe(0)
    if (!index) expect(pixels.rim).toBeGreaterThan(3)
  }
  await page.mouse.up()
})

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

test('A repeat drag after Escape keeps the keyboard ring out of the refraction', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { group, buttons, move } = await example(page, 'zh')
  const first = buttons.first()
  for (let attempt = 0; attempt < 2; attempt++) {
    await move(0)
    await page.mouse.down()
    await move(2)
    await expect(group).toHaveAttribute('data-ink', '')
    await expect(first).toHaveCSS('outline-color', 'rgba(0, 0, 0, 0)')
    await page.keyboard.press('Escape')
    await page.mouse.up()
    await expect(group).not.toHaveAttribute('data-ink', '')
    await buttons.nth(1).focus()
    await page.keyboard.press('Home')
    await expect(first).toBeFocused()
    await expect(first).toHaveCSS('outline-style', 'solid')
    await expect(first).not.toHaveCSS('outline-color', 'rgba(0, 0, 0, 0)')
  }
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

test('A drag keeps its lens without reading back or rewriting the same map', async ({ page }) => {
  const { group, boxes, move, selected } = await example(page, 'en')
  const counts = await group.evaluateHandle((el) => {
    const { style } = el
    const get = style.getPropertyValue.bind(style)
    const set = style.setProperty.bind(style)
    const calls = { reads: 0, writes: 0, duplicate: 0 }
    let previous: string | null = null
    style.getPropertyValue = (name) => {
      if (name === '--segment-lens') calls.reads++
      return get(name)
    }
    style.setProperty = (name, value, priority) => {
      if (name === '--segment-lens') {
        calls.writes++
        if (previous === value) calls.duplicate++
        previous = value
      }
      set(name, value, priority)
    }
    let id = 0
    el.addEventListener('pointerdown', (e) => (id = (e as PointerEvent).pointerId), { once: true })
    return () => {
      Reflect.deleteProperty(style, 'getPropertyValue')
      Reflect.deleteProperty(style, 'setProperty')
      return { calls, id }
    }
  })
  await move(0)
  await page.mouse.down()
  for (const i of [2, 0]) await page.mouse.move(boxes[i].x, boxes[i].y, { steps: 36 })
  const { calls, id } = await counts.evaluate((read) => read())
  if (process.env.EAVILO_SEGMENT_BENCH) {
    // Reuse synthetic events to time synchronous handling without the CSS probes or painting.
    const times = await group.evaluate(
      (el, { id, boxes }) => {
        const moves = Array.from({ length: 1200 }, (_, i) => {
          const t = Math.abs((i % 80) - 40) / 40
          return new PointerEvent('pointermove', {
            buttons: 1,
            bubbles: true,
            pointerId: id,
            clientX: boxes[0].x + (boxes[2].x - boxes[0].x) * t,
            clientY: boxes[0].y,
            isPrimary: true,
            pointerType: 'mouse',
          })
        })
        function sample() {
          const start = performance.now()
          for (const e of moves) el.dispatchEvent(e)
          return performance.now() - start
        }
        for (let i = 0; i < 5; i++) sample()
        const times = Array.from({ length: 21 }, sample).sort((a, b) => a - b)
        return [times[10], times[19]]
      },
      { id, boxes },
    )
    console.log('Segment lens', JSON.stringify({ ...calls, times }))
  }
  await selected(1)
  await page.mouse.up()
  await selected(0)
  expect(calls.reads).toBe(0)
  expect(calls.duplicate).toBe(0)
  expect(calls.writes).toBeGreaterThanOrEqual(3)
  await expect(group).not.toHaveAttribute('data-pressing', '')
  expect(await group.evaluate((el) => el.style.getPropertyValue('--segment-lens'))).toBe('')
  await expect(group).not.toHaveAttribute('data-ink', '')
  await expect(group.locator('button[style*="--button-"]')).toHaveCount(0)
})

test('Dragging past the rail end reuses the clamped frame and reverses immediately', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { group, boxes, move, selected } = await example(page, 'en')
  await move(0)
  const id = await group.evaluateHandle((el) => {
    let pointerId = 0
    el.addEventListener('pointerdown', (e) => (pointerId = (e as PointerEvent).pointerId), {
      once: true,
    })
    return () => pointerId
  })
  await page.mouse.down()
  const last = boxes[2]
  await page.mouse.move(last.x + 8, last.y)
  const rail = group.locator('.ev-segment-rail path')
  const end = await rail.getAttribute('d')
  expect(end).toBeTruthy()
  const writes = await rail.evaluateHandle((path) => {
    const observer = new MutationObserver((records) => (count += records.length))
    let count = 0
    observer.observe(path, { attributes: true, attributeFilter: ['d'] })
    return () => {
      count += observer.takeRecords().length
      observer.disconnect()
      return count
    }
  })
  await page.mouse.move(last.x + 56, last.y, { steps: 24 })
  const count = await writes.evaluate((stop) => stop())
  expect(await rail.getAttribute('d')).toBe(end)
  if (process.env.EAVILO_SEGMENT_BENCH) {
    const timings = await group.evaluate(
      (el, { pointerId, boxes }) =>
        [0, 56].map((extra) => {
          const moves = Array.from({ length: 1200 }, (_, i) => {
            const t = Math.abs((i % 80) - 40) / 40
            return new PointerEvent('pointermove', {
              pointerId,
              bubbles: true,
              buttons: 1,
              pointerType: 'mouse',
              isPrimary: true,
              clientX: boxes[0].x - extra + (boxes[2].x - boxes[0].x + 2 * extra) * t,
              clientY: boxes[0].y,
            })
          })
          function sample() {
            const start = performance.now()
            for (const e of moves) el.dispatchEvent(e)
            return performance.now() - start
          }
          for (let i = 0; i < 5; i++) sample()
          const times = Array.from({ length: 21 }, sample).sort((a, b) => a - b)
          return { extra, p50: times[10], p95: times[19] }
        }),
      { pointerId: await id.evaluate((read) => read()), boxes },
    )
    console.log('Segment rail', JSON.stringify({ count, timings }))
  }
  await move(0)
  expect(await rail.getAttribute('d')).not.toBe(end)
  await selected(1)
  await page.mouse.up()
  await selected(0)
  await expect(rail).not.toHaveAttribute('d', /.+/)
  expect(count).toBe(0)
})
