import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { notices } from './notices.mjs'
import { components } from '../site/catalog/index.ts'
import { variants } from '../site/catalog/variants.ts'

// Build from the same catalog as the web preview without relying on a file:// module server.
const dataUrl = async (asset, mime) =>
  'data:' + mime + ';base64,' + (await readFile('public/' + asset)).toString('base64')
const images = {}
for (const { asset } of components.flatMap(variants)) {
  if (!asset) continue
  assert.match(asset, /^examples\/[\w-]+\.webp$/)
  images[asset] = await dataUrl(asset, 'image/webp')
}
const { output } = await build({
  define: { __CATALOG_IMAGES__: JSON.stringify(images) },
  logLevel: 'warn',
  build: {
    write: false,
    copyPublicDir: false,
    modulePreload: false,
    cssCodeSplit: false,
    assetsInlineLimit: 4 * 1024 * 1024,
  },
})
const html = output.find((f) => f.fileName === 'index.html')
const js = output.find((f) => f.type === 'chunk' && f.isEntry)
const css = output.find((f) => f.fileName.endsWith('.css'))
assert.ok(html && js && css, 'Missing catalog assets')
assert.equal(output.length, 3, 'An external asset would be missing from the offline catalog')
assert.equal(js.imports.length + js.dynamicImports.length, 0)
assert.doesNotMatch(css.source, /<\/style/i)
const icon = await dataUrl('favicon.svg', 'image/svg+xml')
const licenses = await notices()
assert.doesNotMatch(licenses, /<\/script/i)
const content = html.source
  .replace(
    '</body>',
    () => '<script type="text/markdown" id="third-party-notices">' + licenses + '</script></body>',
  )
  .replace('href="./favicon.svg"', () => 'href="' + icon + '"')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css.source + '</style>')
  .replace(
    /<script type="module"[^>]+><\/script>/,
    () => '<script type="module">' + js.code.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
assert.ok(content.includes('<style>') && content.includes('<script type="module">'))
assert.ok(!content.includes('src="./' + js.fileName) && !content.includes('href="./' + css.fileName))
await mkdir('portable', { recursive: true })
await writeFile('portable/Eavilo-UI.html', content)
console.log('Built portable/Eavilo-UI.html · ' + Math.ceil(Buffer.byteLength(content) / 1024) + ' KiB')
