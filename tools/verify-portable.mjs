import assert from 'node:assert/strict'
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium, expect, webkit } from '@playwright/test'
import { catalogs, catalogPath, components } from '../site/catalog/index.ts'
import { kinds } from '../site/catalog/schema.ts'
import { variants, examplePath } from '../site/catalog/variants.ts'

const scratch = await mkdtemp(join(tmpdir(), 'eavilo-ui-offline-'))
const wk = process.env.EAVILO_WEBKIT === '1'
let browser
try {
  const file = join(scratch, 'Eavilo UI 组件.html')
  await copyFile('portable/Eavilo-UI.html', file)
  const url = pathToFileURL(file).href
  browser = wk
    ? await webkit.launch()
    : await chromium.launch({ channel: process.env.EAVILO_CHROME || 'chrome' })
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce', locale: 'zh-CN' })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 180))
  })
  page.on('request', (req) => {
    if (req.url().split('#')[0] !== url && !req.url().startsWith('data:'))
      errors.push(req.url().slice(0, 160))
  })
  await page.goto(url)
  for (const kind of kinds) {
    await page.locator('.top-pages a[href="' + catalogPath(kind) + '"]').click()
    await expect(page.locator('.doc-card')).toHaveCount(catalogs[kind].items.length)
    await expect(page.locator('.top-pages [aria-current]')).toHaveAttribute('href', catalogPath(kind))
  }
  const imagesReady = () =>
    page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, (img) => img.decode()))
      return Array.from(document.images).every((img) => img.naturalWidth && img.src.startsWith('data:'))
    })
  assert.ok(await imagesReady())
  let count = 0
  for (const item of components) {
    for (const [index, alt] of [null, ...variants(item)].entries()) {
      await page.evaluate(
        (route) => {
          location.hash = route
        },
        examplePath(item, index),
      )
      const stage = page.locator('.doc-detail [data-demo="' + item.id + '"]')
      await expect(stage).toBeVisible()
      if (alt) await expect(stage).toHaveAttribute('data-variant', alt.file)
      const path = 'site/' + (alt ? 'variants/' + alt.file : 'examples/' + item.name) + '.tsx'
      const expected = (await readFile(path, 'utf8')).trim()
      assert.equal(await page.locator('#example-source pre code').textContent(), expected)
      await expect(page.locator('.doc-api tbody tr')).toHaveCount(item.props.length)
      assert.ok(await imagesReady())
      if (alt?.asset) {
        const link = page.locator('a[download]')
        await expect(link).toHaveAttribute('download', alt.asset.split('/').pop())
        const src = await link.getAttribute('href')
        assert.ok(src.startsWith('data:image/webp;base64,'))
        assert.deepEqual(Buffer.from(src.split(',')[1], 'base64'), await readFile('public/' + alt.asset))
        await stage.locator('[data-pin="pin-2"]').click()
        await stage.getByRole('switch').click()
        await expect(stage.getByRole('switch')).toBeChecked()
      }
      count++
    }
  }
  await page.goto(url + '#/foundations')
  await expect(page.locator('.doc-colors')).toBeVisible()
  await page.goto(url + '#/guide')
  await page.getByRole('button', { name: '语言 · 简体中文', exact: true }).click()
  await page.getByRole('option', { name: 'English', exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Quick start')
  assert.deepEqual(errors, [])
  console.log(
    (wk ? 'WebKit' : 'Chrome') +
      ' · file:// offline · ' +
      count +
      ' examples, source, images, API, language, device controls, no external requests',
  )
} finally {
  await browser?.close()
  await rm(scratch, { recursive: true, force: true })
}
