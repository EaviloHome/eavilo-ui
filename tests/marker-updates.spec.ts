import { expect, test } from '@playwright/test'
import { build } from 'vite'

test('Canvas updates reuse unchanged marker icons and refresh their inputs', async ({ page }) => {
  const output = await build({
    configFile: false,
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    logLevel: 'error',
    build: {
      write: false,
      lib: { entry: 'tests/marker-updates.tsx', name: 'markers', formats: ['iife'] },
    },
  })
  const result = Array.isArray(output) ? output[0] : output
  if (!('output' in result)) throw Error('Missing test bundle')
  const bundle = result.output[0]
  await page.addScriptTag({ content: bundle.code })
  for (const kind of ['badge', 'pin', 'light']) {
    const result = await page.evaluate((kind) => {
      const { markers } = window as Window &
        typeof globalThis & { markers: typeof import('./marker-updates') }
      return markers.measure(kind)
    }, kind)
    console.log('Marker updates', kind, JSON.stringify(result))
    const faces = kind === 'light' ? 144 : 48
    expect(result.initial).toBe(faces)
    expect.soft(result.repeated).toBe(0)
    await expect(page.locator('svg.lucide-camera')).toHaveCount(faces)
    if (kind === 'badge') {
      await expect(page.locator('title').first()).toHaveText(result.label)
      await expect(page.locator('.badge-disc').first()).toHaveAttribute('r', '12')
    } else {
      await expect(page.locator('button').first()).toHaveAccessibleName(result.label)
      expect(result.action).toBe(String(result.frame))
    }
  }
})
