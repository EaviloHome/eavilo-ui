import { expect, test } from '@playwright/test'

for (const kind of ['switch', 'device-group']) {
  const filled = kind === 'device-group'
  const flag = filled ? 'data-dragging' : 'data-sliding'
  test(kind + ' enters and leaves the drag state once per gesture', async ({ page }) => {
    await page.goto('/?lang=zh#/components/' + kind)
    const item = page.locator('[data-demo="' + kind + '"]').getByRole(filled ? 'slider' : 'switch')
    await item.scrollIntoViewIfNeeded()
    const box = (await item.boundingBox())!
    const x = box.x + box.width * 0.75
    const y = box.y + box.height / 2
    const end = box.x + box.width * 0.25
    const state = await item.evaluateHandle((el, flag) => {
      let id = 0
      el.addEventListener(
        'pointerdown',
        (e) => {
          id = (e as PointerEvent).pointerId
        },
        { once: true },
      )
      const changes: (string | null)[] = []
      const monitor = new MutationObserver((records) => {
        for (const record of records) changes.push(record.oldValue)
      })
      monitor.observe(el, { attributes: true, attributeOldValue: true, attributeFilter: [flag] })
      return { monitor, changes, id: () => id }
    }, flag)
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(end, y, { steps: 24 })
    await expect(item).toHaveAttribute(flag, '')
    const { changes, id } = await state.evaluate((s) => {
      s.monitor.disconnect()
      return { changes: s.changes, id: s.id() }
    })
    // Compare the same JS path outside the observer. Pointer events are synthetic
    // here, so this excludes native range changes, pointer hardware and painting.
    const times = await item.evaluate(
      (el, { id, x, y, end }) => {
        const moves = Array.from(
          { length: 1000 },
          (_, i) =>
            new PointerEvent('pointermove', {
              pointerId: id,
              buttons: 1,
              isPrimary: true,
              pointerType: 'mouse',
              bubbles: true,
              clientX: end + ((i % 10) * (x - end)) / 20,
              clientY: y,
            }),
        )
        function sample() {
          const start = performance.now()
          for (const move of moves) el.dispatchEvent(move)
          return performance.now() - start
        }
        for (let i = 0; i < 5; i++) sample()
        const t = Array.from({ length: 21 }, sample).sort((a, b) => a - b)
        return [t[10], t[19]]
      },
      { id, x, y, end },
    )
    await page.mouse.up()
    await expect(item).not.toHaveAttribute(flag, '')
    if (!filled) await expect(item).toHaveAttribute('aria-checked', 'false')
    else await expect(item).toHaveValue('25')
    console.log('Drag marker', kind, changes.length, times)
    expect(changes).toEqual([null])
  })
}

test('A filled slider waits for its own pointer to cross the threshold and resets on cancel', async ({
  page,
}) => {
  await page.goto('/?lang=en#/components/device-group')
  const field = page.locator('[data-demo="device-group"]').getByRole('slider')
  const states = await field.evaluate((el) => {
    function send(type: string, clientX: number, pointerId = 7) {
      el.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId,
          clientX,
          button: 0,
          pointerType: 'touch',
          isPrimary: pointerId === 7,
        }),
      )
      return el.hasAttribute('data-dragging')
    }
    return [
      send('pointerdown', 10),
      send('pointermove', 20, 8),
      send('pointermove', 12),
      send('pointermove', 13),
      send('pointermove', 10),
      send('pointercancel', 10, 8),
      send('pointercancel', 10),
      send('pointermove', 20),
      send('pointerdown', 10),
      send('pointercancel', 10),
      send('pointermove', 20),
    ]
  })
  expect(states).toEqual([false, false, false, true, true, true, false, false, false, false, false])
})
