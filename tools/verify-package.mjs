import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'
import { bootstrap } from '../site/catalog/guide.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const scratch = await mkdtemp(join(tmpdir(), 'eavilo-ui-consumer-'))
const fromRegistry = process.argv.includes('--registry')
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const options = {
  cwd: scratch,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'inherit'],
  shell: process.platform === 'win32',
}
const put = (file, content) => writeFile(join(scratch, file), content)
const run = (cmd, args) => execFileSync(cmd, args, options)
let server, browser
try {
  const archive = fromRegistry
    ? null
    : run(npm, ['pack', join(root, 'dist'), '--silent', '--ignore-scripts']).trim()
  if (!fromRegistry) assert.equal(archive, 'eavilo-ui-' + pkg.version + '.tgz')
  const deps = [
    'react',
    'react-dom',
    'typescript',
    '@types/react',
    '@types/react-dom',
    'vite',
    '@vitejs/plugin-react',
  ]
  const versions = Object.fromEntries(deps.map((key) => [key, pkg.devDependencies[key]]))
  await put(
    'package.json',
    JSON.stringify({
      name: 'ui-consumer-test',
      private: true,
      type: 'module',
      dependencies: versions,
    }),
  )
  run(npm, [
    'install',
    fromRegistry ? pkg.name + '@' + pkg.version : './' + archive,
    ...(fromRegistry ? ['--registry=https://registry.npmjs.org/'] : []),
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    ...(process.argv.includes('--offline') ? ['--offline'] : []),
  ])
  const lock = JSON.parse(await readFile(join(scratch, 'package-lock.json'), 'utf8'))
  const installed = lock.packages['node_modules/' + pkg.name]
  assert.equal(installed.version, pkg.version)
  if (fromRegistry) {
    const url = new URL(installed.resolved)
    assert.equal(url.origin, 'https://registry.npmjs.org')
    // npm removes the scope from its tarball filename, unlike npm pack.
    const filename = pkg.name.split('/').pop() + '-' + pkg.version + '.tgz'
    assert.equal(url.pathname, '/' + pkg.name + '/-/' + filename)
    console.log('Verified public npm download', installed.resolved, installed.integrity)
  }
  await put(
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        module: 'ESNext',
        moduleResolution: 'Bundler',
        strict: true,
        jsx: 'react-jsx',
        noEmit: true,
        types: ['vite/client'],
        target: 'ES2022',
        lib: ['ES2023', 'DOM', 'DOM.Iterable'],
      },
      include: ['src'],
    }),
  )
  await put(
    'vite.config.mjs',
    "import react from '@vitejs/plugin-react'\nexport default {plugins:[react()]}\n",
  )
  await mkdir(join(scratch, 'src'))
  for (const path of ['examples', 'variants'])
    await cp(join(root, 'site', path), join(scratch, 'src', path), { recursive: true })
  await put(
    'src/main.tsx',
    bootstrap
      .replace('Button, Language', 'Button, Logo, Loader, Waiting, Slider, SplitSlider, Language')
      .replace(
        '<Language />',
        `<Language /><Logo width={100}/><Loader />
         <Loader progress={37.5} fullLogo /><Waiting fullLogo />
         <Slider variant="filled" height={60} background="#234744" fillBackground="var(--aqua)" aria-label="Light" />
         <SplitSlider left={{value: 100, onChange: () => {}}} right={{value: 0, onChange: () => {}}} />`,
      ),
  )
  await put(
    'index.html',
    '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  )
  run(process.execPath, ['node_modules/typescript/bin/tsc'])
  run(process.execPath, ['node_modules/vite/bin/vite.js', 'build'])
  run(process.execPath, [
    '--input-type=module',
    '--eval',
    "import {Button} from '@eavilo/ui'; if(typeof Button!=='function')process.exit(1)",
  ])
  const { preview } = await import('vite')
  server = await preview({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    preview: { host: '127.0.0.1', port: 0 },
  })
  browser = await chromium.launch({
    channel: process.env.EAVILO_CHROME || 'chrome',
    args: ['--no-proxy-server'],
  })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url())
  })
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/')
  await page.getByRole('button', { name: '保存草稿' }).waitFor()
  assert.equal(
    await page.locator('button.primary').evaluate((el) => getComputedStyle(el).backgroundColor),
    'rgb(250, 250, 250)',
  )
  await page.getByRole('button', { name: '语言 · 简体中文', exact: true }).click()
  await page.getByRole('option', { name: 'English', exact: true }).click()
  await page.getByRole('button', { name: 'Save draft' }).waitFor()
  assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'), '37.5')
  assert.equal(await page.locator('.loader-logo').count(), 2)
  assert.equal(await page.locator('img').count(), 5)
  assert.equal(await page.locator('.filled-slider').evaluate((el) => el.offsetHeight), 60)
  const split = page.locator('.split-rail')
  assert.equal(await split.evaluate((el) => getComputedStyle(el, '::after').width), '2px')
  assert.deepEqual(
    await split.locator('input').evaluateAll((inputs) => inputs.map((el) => [el.dir, el.value])),
    [
      ['ltr', '100'],
      ['rtl', '0'],
    ],
  )
  assert.equal(
    await page.locator('.level-fill').evaluate((el) => getComputedStyle(el).backgroundColor),
    'rgb(134, 217, 211)',
  )
  await page.evaluate(() => Promise.all(Array.from(document.images, (image) => image.decode())))
  assert.deepEqual(errors, [])
  console.log(
    'Verified clean install, ESM import, TSX examples, types, CSS, brand images and language switch',
  )
} catch (error) {
  if (error.stdout) process.stderr.write(error.stdout)
  throw error
} finally {
  await browser?.close()
  if (server) await server.close()
  await rm(scratch, { recursive: true, force: true })
}
