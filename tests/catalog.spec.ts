import { expect, test, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { catalogs, catalogPath, components, componentPath } from '../site/catalog'
import { kindLabels, kinds } from '../site/catalog/schema'
import { installPackage, installVersion, releaseUrl, repositoryUrl, npmUrl } from '../site/catalog/guide'
import { examplePath, variants } from '../site/catalog/variants'

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const issues: string[] = []
  errors.set(page, issues)
  page.on('pageerror', (error) => issues.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(msg.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) issues.push(response.url())
  })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin === 'http://127.0.0.1:4386' && !url.pathname.startsWith('/api/'))
      return route.continue()
    issues.push(url.toString())
    return route.abort()
  })
})
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([])
})
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const view = (page: Page, id: string) => page.locator('[data-demo="' + id + '"]')
const fits = async (page: Page) => {
  const overflow = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        'html,.doc-top,.doc-right,.catalog-switch,.mobile-pages,.doc-card,.doc-preview,.doc-demo,.doc-header,.doc-table-frame,.doc-colors,.doc-cases,.doc-filters,.doc-install pre',
      ),
    )
      .filter((el) => el.scrollWidth > el.clientWidth + 2)
      .map((el) => el.className || el.tagName),
  )
  expect(overflow).toEqual([])
}

test('Quick start shows the matching release archive, npm commands and source in both languages', async ({
  page,
}) => {
  for (const lang of ['zh', 'en']) {
    await page.goto('/?lang=' + lang + '#/guide')
    await expect(page.locator('.doc-version')).toHaveAttribute('href', releaseUrl(version))
    const command = `npm install --save-exact ${repositoryUrl}/releases/download/v${version}/eavilo-ui-${version}.tgz`
    await expect(page.locator('.doc-guide pre code').first()).toHaveText(command)
    const targets = await page
      .locator('.doc-guide a')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
    for (const link of [repositoryUrl, releaseUrl(version), npmUrl]) expect(targets).toContain(link)
    await page.locator('.doc-disclosure summary').click()
    await expect(page.locator('.doc-disclosure pre code').first()).toHaveText(installPackage)
    await expect(page.locator('.doc-disclosure')).toContainText(installVersion(version))
    await expect(page.locator('.doc-disclosure')).toContainText('git clone ' + repositoryUrl)
    await fits(page)
  }
})
test('Both directories list only their own components and each category filters that page', async ({
  page,
}) => {
  await page.goto('/')
  const cards = page.locator('.doc-card')
  const cardLinks = page.locator('.doc-card-caption')
  const sidebar = page.locator('.doc-rail .nav-section a')
  const links = (locator: typeof cards) =>
    locator.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')).sort())
  await expect(cards).toHaveCount(catalogs.basic.items.length)
  await button(page, '列表视图').click()
  await expect(page.locator('.doc-card-caption p')).toHaveCount(catalogs.basic.items.length)
  await page.reload()
  await expect(button(page, '列表视图')).toHaveAttribute('aria-pressed', 'true')
  for (const kind of kinds) {
    const { items, sections } = catalogs[kind]
    const tab = page.locator('.top-pages a[href="' + catalogPath(kind) + '"]')
    await tab.click()
    await expect(tab).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('h1')).toHaveText(kindLabels[kind][0])
    await expect(cards).toHaveCount(items.length)
    expect(await links(cardLinks)).toEqual(items.map(componentPath).sort())
    expect(await links(sidebar)).toEqual(items.map(componentPath).sort())
    await expect(button(page, '列表视图')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.doc-filters a')).toHaveCount(sections.length + 1)
    for (const section of sections) {
      await page.locator('.doc-filters a[href="' + catalogPath(kind, section.group) + '"]').click()
      await expect(cards).toHaveCount(section.items.length)
      expect(await links(cardLinks)).toEqual(section.items.map(componentPath).sort())
    }
  }
  await button(page, '网格视图').click()
  await page.reload()
  await expect(button(page, '网格视图')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.doc-filters a[aria-current]')).toHaveText('智能家居')
})

test('Navigation keeps the selected page on detail links and restores the category on Back', async ({
  page,
}) => {
  await page.goto('/#/group/devices')
  await expect(view(page, 'device-row')).toBeVisible()
  await page.locator('.doc-card-caption[href="#/components/device-row"]').click()
  await page.locator('.doc-trail a').last().click()
  await expect(page).toHaveURL(/#\/composite\/devices$/)
  await page.locator('.top-pages a[href="#/basic"]').click()
  await page.locator('.doc-filters a[href="#/basic/layout"]').click()
  await page.locator('.doc-card-caption[href="#/components/row"]').click()
  await expect(page.locator('.doc-trail a').first()).toHaveAttribute('href', '#/basic')
  await page.goBack()
  await expect(page.locator('.doc-filters a[aria-current]')).toHaveText('布局容器')
  await expect(page.locator('main')).toBeFocused()
  await page.goto('/#/basic/devices')
  await expect(page.locator('.doc-missing')).toBeVisible()
})

test('Search crosses directories and a detail page keeps its type, group and language', async ({
  page,
}) => {
  await page.goto('/#/basic/form')
  await expect(page.locator('.doc-filters a[aria-current]')).toHaveText('表单输入')
  const cards = page.locator('.doc-card')
  await page.keyboard.press('Control+k')
  const field = page.getByRole('searchbox')
  await expect(field).toBeFocused()
  await field.fill('灯光')
  await expect(view(page, 'device-pin')).toBeVisible()
  await expect(page.locator('.doc-card:has([data-demo=device-pin]) .result-kind')).toHaveText('复合组件')
  await field.press('Escape')
  await expect(page.locator('.doc-filters a[aria-current]')).toHaveText('表单输入')
  await expect(view(page, 'device-pin')).toHaveCount(0)
  await page.keyboard.press('Control+k')
  await field.fill('not_a_known_control')
  await expect(cards).toHaveCount(0)
  await page.locator('.doc-empty button').click()
  await expect(field).toBeFocused()
  await field.fill('DevicePin')
  await field.press('Enter')
  await expect(page).toHaveURL(/#\/components\/device-pin$/)
  await expect(page.locator('h1')).toContainText('三维设备标记')
  await expect(page.locator('.top-pages a[aria-current]')).toHaveText('复合组件')
  await expect(page.locator('.doc-trail a').first()).toHaveAttribute('href', '#/composite')
  await expect(page.locator('.doc-trail a').last()).toHaveAttribute('href', '#/composite/devices')
  await page.keyboard.press('/')
  await field.fill('温度')
  await expect(view(page, 'thermostat')).toBeVisible()
  await field.press('Escape')
  await expect(page.locator('.doc-detail')).toBeVisible()
  await page.locator('.doc-locale button').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await page.getByRole('option', { name: 'English' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.reload()
  await expect(page.locator('h1')).toContainText('3D device pin')
  await page.goto('/?lang=zh#/components/button')
  await expect(page.locator('h1')).toContainText('按钮')
  await expect(page).toHaveURL(/\/#\/components\/button$/)
})

for (const [lang, w] of [
  ['zh', 1440],
  ['en', 360],
] as const) {
  test(
    'Every route renders actual example source and its API, ' + lang + ' at ' + w,
    async ({ page }) => {
      test.setTimeout(95000)
      await page.setViewportSize({ width: w, height: 844 })
      await page.goto('/?lang=' + lang)
      await expect(page.locator('.doc-card')).toHaveCount(catalogs.basic.items.length)
      for (const item of components) {
        const demos = [null, ...variants(item)]
        for (const [index, alt] of demos.entries()) {
          await page.evaluate(
            (hash) => {
              location.hash = hash
            },
            examplePath(item, index),
          )
          const stage = page.locator('.doc-detail [data-demo="' + item.id + '"]')
          await expect(stage).toBeVisible()
          if (alt) await expect(stage).toHaveAttribute('data-variant', alt.file)
          const codeButton = page.locator('.doc-demo [aria-controls="example-source"]')
          if ((await codeButton.getAttribute('aria-expanded')) !== 'true') await codeButton.click()
          const expected = readFileSync(
            'site/' + (alt ? 'variants/' + alt.file : 'examples/' + item.name) + '.tsx',
            'utf8',
          ).trim()
          await expect(page.locator('#example-source pre code')).toHaveText(expected)
          expect(await page.locator('#example-source pre code').textContent()).toBe(expected)
          await expect(page.locator('.doc-api tbody tr')).toHaveCount(item.props.length)
          await fits(page)
        }
      }
      for (const hash of ['guide', 'foundations', 'missing-page']) {
        await page.goto('/#/' + hash)
        await expect(page.locator(hash === 'missing-page' ? '.doc-missing' : '.doc-guide')).toBeVisible()
        await fits(page)
      }
    },
  )
}
test('Copy uses the exact running example, import statement, and CSS variable with a manual fallback', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          if (document.body.dataset.deny) throw Error('Unavailable')
          document.body.dataset.copy = text
        },
      },
    })
  })
  await page.goto('/#/components/button')
  await page.locator('.doc-demo-actions [aria-label="复制代码"]').click()
  await expect(page.locator('body')).toHaveAttribute(
    'data-copy',
    readFileSync('site/examples/Button.tsx', 'utf8').trim(),
  )
  await button(page, '复制导入语句').click()
  await expect(page.locator('body')).toHaveAttribute('data-copy', "import { Button } from '@eavilo/ui'")
  await button(page, '查看代码').click()
  await page.evaluate(() => {
    document.body.dataset.deny = '1'
  })
  await page.locator('#example-source .doc-code-head button').click()
  await expect(page.locator('.copy-manual textarea')).toHaveValue(
    readFileSync('site/examples/Button.tsx', 'utf8').trim(),
  )
  await page.locator('.copy-manual button').click()
  await page.evaluate(() => {
    delete document.body.dataset.deny
  })
  await page.getByRole('link', { name: '设计基础', exact: true }).click()
  await page.locator('.doc-colors button').filter({ hasText: '品牌强调' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-copy', 'var(--accent)')
})
test('Small touchscreen supports directory, search, direct links and a modal device panel', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await page.locator('.catalog-switch a[href="#/composite"]').tap()
    await expect(page.locator('.doc-card')).toHaveCount(catalogs.composite.items.length)
    await page.locator('.doc-filters a[href="#/composite/devices"]').tap()
    await expect(view(page, 'device-row')).toBeVisible()
    await button(page, '打开目录').tap()
    await page.locator('dialog a[href="#/components/device-row"]').tap()
    await expect(page.locator('dialog[open]')).toHaveCount(0)
    await page.locator('.device-item').tap()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('dialog').getByRole('switch').tap()
    await button(page, '关闭').tap()
    await expect(page.locator('.device-row [role=switch]')).toHaveAttribute('aria-checked', 'false')
    await button(page, '搜索组件').tap()
    await page.getByRole('searchbox').fill('滑块')
    await page.locator('a.doc-card-caption[href="#/components/slider"]').tap()
    await expect(view(page, 'slider')).toBeVisible()
    await fits(page)
  } finally {
    await context.close()
  }
})
test('Responsive grid, tabular view and long labels stay within phone and desktop widths', async ({
  page,
}) => {
  for (const kind of kinds) {
    await page.goto('/?lang=en' + catalogPath(kind))
    await expect(page.locator('.doc-card')).toHaveCount(catalogs[kind].items.length)
    for (const name of ['Grid view', 'List view']) {
      await button(page, name).click()
      for (const width of [
        320, 360, 390, 620, 621, 760, 845, 861, 999, 1001, 1151, 1280, 1400, 1680, 1920,
      ]) {
        await page.setViewportSize({ width, height: 860 })
        await expect(
          page.locator(width <= 1000 ? '.catalog-switch [aria-current]' : '.top-pages [aria-current]'),
        ).toBeVisible()
        await fits(page)
      }
    }
  }
  await page.goto('/#/components/device-row/offline')
  await page.setViewportSize({ width: 320, height: 660 })
  await fits(page)
  await page.locator('.device-item').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await fits(page)
})

test('No automated accessibility violations on all pages and example variants', async ({ page }) => {
  test.setTimeout(180000)
  const paths = [
    ...kinds.map((kind) => catalogPath(kind)),
    '#/foundations',
    '#/guide',
    ...components.flatMap((item) => [null, ...variants(item)].map((_, i) => examplePath(item, i))),
  ]
  await page.goto('/')
  for (const hash of paths) {
    await page.evaluate((hash) => {
      location.hash = hash
    }, hash)
    if (hash.startsWith('#/components/')) {
      const item = components.find((c) => c.id === hash.split('/')[2])!
      const pos = [null, ...variants(item)].findIndex((_, i) => examplePath(item, i) === hash)
      const demo = page.locator('.doc-detail [data-demo="' + item.id + '"]')
      await expect(demo).toBeVisible()
      if (pos > 0) await expect(demo).toHaveAttribute('data-variant', variants(item)[pos - 1].file)
      const code = page.locator('.doc-demo [aria-controls="example-source"]')
      if ((await code.getAttribute('aria-expanded')) === 'false') await code.click()
    } else {
      await expect(
        page.locator(
          hash.endsWith('guide')
            ? '.doc-disclosure'
            : hash.endsWith('foundations')
              ? '.doc-colors'
              : '.doc-gallery',
        ),
      ).toBeVisible()
    }
    const result = await new AxeBuilder({ page }).analyze()
    expect
      .soft(
        result.violations.map((v) => [v.id, v.nodes[0].target]),
        hash,
      )
      .toEqual([])
  }
})
