import { readFile } from 'node:fs/promises'
import { chromium, webkit } from '@playwright/test'

// Add a cache reset only to the in-memory test modules. Time cold maps, including PNG encoding.
const files = [process.argv[2], 'dist/components/sliderLens.js'].filter(Boolean)
const sources = await Promise.all(
  files.map(async (file) => {
    const code = (await readFile(file, 'utf8')) + '\nexport const clear = () => lenses.clear()'
    return 'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
  }),
)
const browser =
  process.env.EAVILO_WEBKIT === '1'
    ? await webkit.launch()
    : await chromium.launch({
        channel: process.env.EAVILO_CHROME || 'chrome',
        args: ['--no-proxy-server'],
      })
try {
  const page = await browser.newPage()
  const report = await page.evaluate(async (urls) => {
    const modules = await Promise.all(urls.map((url) => import(url)))
    // Check every aspect ratio that can have its own cache key.
    let checked = 0
    for (const segment of [false, true]) {
      const height = segment ? 128 : 72
      for (let width = height; width <= height * 6; width += 8) {
        const images = modules.map((m) => m.glassLens(document, width, height, segment))
        if (!images[0].startsWith('url(') || new Set(images).size !== 1)
          throw Error('Different or missing lens at ' + width + 'x' + height)
        checked++
      }
    }
    const results = {}
    for (const [name, w, h, segment] of [
      ['slider', 28, 18, false],
      ['round', 40, 40, true],
      ['segment', 100, 40, true],
      ['wide', 160, 40, true],
    ]) {
      const samples = modules.map(() => [])
      for (let pair = 0; pair < 26; pair++) {
        const order = [...modules.keys()]
        for (const i of pair % 2 ? order.reverse() : order) {
          const m = modules[i]
          const start = performance.now()
          for (let k = 0; k < 12; k++) {
            m.clear()
            m.glassLens(document, w, h, segment)
          }
          const ms = performance.now() - start
          if (pair >= 5) samples[i].push(ms)
        }
      }
      results[name] = samples.map((s) => {
        s.sort((a, b) => a - b)
        return [s[10], s[19]]
      })
    }
    return { checked, results }
  }, sources)
  console.log(JSON.stringify({ browser: browser.version(), ...report }))
} finally {
  await browser.close()
}
