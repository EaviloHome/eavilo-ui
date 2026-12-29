import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'
import * as ui from '../dist/index.js'
import {
  catalogs,
  catalogPath,
  components,
  sections,
  findItems,
  exampleStyles,
} from '../site/catalog/index.ts'
import { kinds, kindLabels } from '../site/catalog/schema.ts'
import { variants, examplePath } from '../site/catalog/variants.ts'
import {
  npmUrl,
  installPackage,
  installVersion,
  localeApi,
  repositoryUrl,
} from '../site/catalog/guide.ts'
const sorted = (items) => [...items].sort()
const read = (path) => readFileSync(path, 'utf8')

test('Public guides use npm and the package includes its runtime dependencies and license terms', () => {
  const pkg = JSON.parse(read('package.json'))
  const dist = JSON.parse(read('dist/package.json'))
  assert.equal(dist.version, pkg.version)
  assert.equal(dist.name, pkg.name)
  assert.equal(dist.homepage, 'https://ui.eavilo.com/')
  assert.equal(dist.repository.url, 'git+' + repositoryUrl + '.git')
  assert.equal(dist.license, 'MIT')
  assert.equal(pkg.private, true)
  assert.equal(dist.private, undefined)
  assert.equal(dist.publishConfig.access, 'public')
  assert.deepEqual(dist.dependencies, pkg.dependencies)
  assert.ok(dist.dependencies['lucide-react'])
  assert.deepEqual(Object.keys(dist.peerDependencies).sort(), ['react', 'react-dom'])
  assert.equal(installPackage, 'npm install ' + dist.name)
  assert.equal(npmUrl, 'https://www.npmjs.com/package/' + dist.name)
  assert.equal(
    installVersion(dist.version),
    'npm install --save-exact ' + dist.name + '@' + dist.version,
  )
  for (const file of ['LICENSE.md', 'BRANDING.md']) assert.equal(read('dist/' + file), read(file))
  for (const doc of ['README.md', 'README.zh-CN.md', 'docs/组件用法.md', 'docs/Components.md']) {
    const content = read(doc)
    assert.ok(content.includes('\n' + installPackage + '\n'), 'Check install command in ' + doc)
    assert.ok(content.includes(npmUrl))
    assert.doesNotMatch(content, /npm install .*releases\/download/)
    if (doc.startsWith('README')) {
      const published = read('dist/' + doc)
      assert.doesNotMatch(published, /\]\((?!https:\/\/|http:\/\/127\.0\.0\.1:4315\/)/)
      assert.ok(published.includes(repositoryUrl + '/blob/v' + dist.version + '/'))
    }
    if (doc.startsWith('docs/')) {
      assert.ok(content.includes(installVersion(dist.version)))
      assert.doesNotMatch(content, /localhost|127\.0\.0\.1/)
      assert.ok(content.includes(pkg.homepage + '?lang='))
    }
  }
})
test('Each public component has a catalog entry and runnable source. Helpers have a guide.', () => {
  const names = components.map((entry) => entry.name)
  const runtime = Object.keys(ui)
  assert.deepEqual(sorted(names), sorted(runtime.filter((k) => /^[A-Z]/.test(k))))
  assert.deepEqual(
    sorted(localeApi.map(([name]) => name.split('(')[0])),
    sorted(runtime.filter((k) => /^[a-z]/.test(k))),
  )
  assert.equal(new Set(components.map((i) => i.id)).size, components.length)
  assert.ok(sections.every((s) => s.items.length))
  assert.deepEqual(sorted(readdirSync('site/examples')), sorted(names.map((n) => n + '.tsx')))
  assert.deepEqual(
    sorted(readdirSync('site/variants')),
    sorted(components.flatMap((i) => variants(i).map((v) => v.file + '.tsx'))),
  )
})

test('Each public component is discoverable on exactly one page, including its sidebar and filters', () => {
  const publicNames = sorted(Object.keys(ui).filter((name) => /^[A-Z]/.test(name)))
  const onPages = kinds.flatMap((kind) => {
    const { items, sections } = catalogs[kind]
    assert.ok(items.length > 0 && sections.every((s) => s.items.length))
    assert.ok(items.every((item) => item.kind === kind))
    const visible = findItems('', undefined, kind).map((i) => i.name)
    assert.deepEqual(sorted(visible), sorted(items.map((i) => i.name)))
    for (const { group, items: filtered } of sections) {
      assert.deepEqual(findItems('', group, kind), filtered)
    }
    return visible
  })
  assert.deepEqual(
    sorted(onPages),
    publicNames,
    'Each public component needs a single basic or composite preview',
  )
  for (const [index, path] of ['docs/组件用法.md', 'docs/Components.md'].entries()) {
    const doc = read(path)
    for (const kind of kinds) {
      assert.ok(doc.includes(kindLabels[kind][index]))
      assert.ok(doc.includes(catalogPath(kind) + ')'))
    }
  }
})

test('English and Chinese guides contain every exact example with working styles and routes', () => {
  const docs = ['docs/组件用法.md', 'docs/Components.md'].map(read)
  const urls = new Set()
  const imported = read('src/styles/index.css')
  for (const item of components) {
    for (const field of [item.title, item.summary, item.usage])
      assert.ok(field.every((text) => text.trim()))
    assert.ok(item.props.every((p) => p[3].trim() && p[4].trim()))
    const cases = [null, ...variants(item)]
    for (const [index, alt] of cases.entries()) {
      const path = alt ? 'variants/' + alt.file : 'examples/' + item.name
      const text = read('site/' + path + '.tsx').trim()
      const url = examplePath(item, index)
      assert.ok(!urls.has(url), url)
      urls.add(url)
      assert.ok(text.includes(" from '@eavilo/ui'"), path)
      assert.match(text, new RegExp('<' + item.name + '(\\s|/|>)'))
      if (alt?.asset) assert.ok(existsSync('public/' + alt.asset))
      assert.doesNotMatch(text, /\b(?:fetch|eval|XMLHttpRequest|WebSocket)\s*\(/)
      for (const sheet of exampleStyles(item, text)) {
        assert.ok(imported.includes("'./" + sheet + ".css'"), sheet)
        assert.equal(read('src/styles/' + sheet + '.css'), read('dist/styles/' + sheet + '.css'))
      }
      for (const doc of docs) {
        assert.ok(doc.includes(url + ')'), url)
        assert.ok(doc.includes(text), path)
      }
    }
  }
})
test('Prop rows match compiled declarations and all mandatory component props are documented', () => {
  const target = resolve('dist/index.d.ts')
  const program = ts.createProgram([target], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    skipLibCheck: true,
  })
  const checker = program.getTypeChecker()
  const source = program.getSourceFile(target)
  const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(source))
  for (const item of components) {
    const symbol = exports.find((s) => s.name === item.name)
    const signature = checker.getTypeOfSymbolAtLocation(symbol, source).getCallSignatures()[0]
    const [param] = signature.getParameters()
    const props = checker.getTypeOfSymbolAtLocation(param, source)
    const members = props.isUnion() ? props.types : [props]
    const names = members.flatMap((t) => t.getProperties().map((p) => p.name))
    const documented = item.props
      .map((p) => p[0])
      .filter((key) => item.name !== 'Tips' || !key.startsWith('data-'))
    if (item.name === 'Tips') assert.deepEqual(documented, ['reflections'])
    assert.equal(new Set(documented).size, documented.length, item.name)
    for (const key of documented)
      assert.ok(names.includes(key), item.name + '.' + key + ' does not exist')
    for (const member of members)
      for (const prop of member.getProperties()) {
        if (prop.flags & ts.SymbolFlags.Optional) continue
        if (
          members.some(
            (m) => !m.getProperty(prop.name) || m.getProperty(prop.name).flags & ts.SymbolFlags.Optional,
          )
        )
          continue
        assert.equal(
          item.props.find((row) => row[0] === prop.name)?.[2],
          null,
          item.name + '.' + prop.name + ' should be required',
        )
      }
  }
})
test('Search handles names in both languages, aliases, props and categories', () => {
  assert.equal(findItems('device pin')[0].name, 'DevicePin')
  assert.equal(findItems('light pin')[0].name, 'LightPin')
  assert.equal(findItems('light switch')[0].name, 'LightSwitch')
  assert.equal(findItems('灯具开关', 'devices', 'composite')[0].name, 'LightSwitch')
  assert.equal(findItems('灯光 小开关', 'devices', 'composite')[0].name, 'LightPin')
  assert.equal(findItems('设备 标记').length, 2)
  assert.equal(findItems('swatches')[0].name, 'Swatches')
  assert.ok(findItems('灯光').some((i) => i.name === 'DevicePin'))
  assert.ok(findItems('onInspect').some((i) => i.name === 'DeviceRow'))
  assert.ok(findItems('mm', 'form').some((i) => i.name === 'Num'))
  assert.equal(findItems('unknown_zz123').length, 0)
  assert.equal(findItems('   ').length, components.length)
})
