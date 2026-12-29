import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { catalogs, catalogPath, sections, components, exampleStyles } from '../site/catalog/index.ts'
import { groups, kinds, kindLabels } from '../site/catalog/schema.ts'
import { examplePath, variants } from '../site/catalog/variants.ts'
import { bootstrap, installPackage, installVersion, npmUrl, localeApi } from '../site/catalog/guide.ts'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const { homepage: base, version } = JSON.parse(await readFile('package.json', 'utf8'))
const code = (text) => '`' + String(text).replaceAll('|', '\\|') + '`'
const block = (text) => '```tsx\n' + text.trim() + '\n```'
const read = (path) => readFile(path, 'utf8')
const check = process.argv.includes('--check')
const cases = components.reduce((n, item) => n + variants(item).length, 0)
async function generate(index) {
  const zh = index === 0
  const t = (z, e) => (zh ? z : e)
  const content = []
  const add = (...lines) => content.push(...lines)
  add(
    t('# Eavilo UI 组件用法', '# Eavilo UI component reference'),
    '',
    t(
      '本文由组件目录与可运行的 TSX 示例生成。修改示例或参数后执行 `npm run docs`。',
      'Generated from the live TSX examples and catalog. Run `npm run docs` after changing an example or prop.',
    ),
    '',
    [
      t(
        '[接入指南](../README.zh-CN.md) · [English](Components.md)',
        '[Setup](../README.md) · [简体中文](组件用法.md)',
      ),
      ...kinds.map(
        (kind) =>
          '[' +
          kindLabels[kind][index] +
          '](' +
          base +
          '?lang=' +
          t('zh', 'en') +
          catalogPath(kind) +
          ')',
      ),
    ].join(' · '),
    '',
    t('## 开始使用', '## Get started'),
    '',
    t(
      '在线目录包含 ' +
        components.length +
        ' 个组件和 ' +
        cases +
        ' 个补充示例。点击名称查看参数，点击「查看代码」获取当前示例源码。按 ⌘ K 或 Ctrl K 搜索，Esc 退出搜索。',
      'Browse ' +
        components.length +
        ' components and ' +
        cases +
        ' additional examples. Open a name for props or choose View code for the current source. Press ⌘ K or Ctrl K to search and Escape to exit search.',
    ),
    '',
    t(
      '组件站使用临时数据。复制示例时在应用入口加载一次完整样式和 Tips。选择按需加载时请参考示例下方的样式清单。',
      'Examples use temporary state. Import the full stylesheet and mount Tips once in your application shell. For selective imports use the stylesheet lists shown with the examples.',
    ),
    '',
    t(
      '在 React 19 和 React DOM 19 项目中从 [npm](' + npmUrl + ') 安装组件库。图标和字体随包安装。',
      'Install the library from [npm](' +
        npmUrl +
        ') in your React 19 and React DOM 19 project. Icons and fonts are included as dependencies.',
    ),
    '',
    '```sh\n' + installPackage + '\n```',
    '',
    t(
      '如需锁定本手册版本，请先查看[快速开始](' +
        base +
        '?lang=zh#/guide)中的发布包。npm 已列出对应版本时也可运行 ',
      'See [Quick start](' +
        base +
        '?lang=en#/guide) for the release archive. Once this version is on npm, you can also run ',
    ) +
      code(installVersion(version)) +
      t('。', '.'),
    '',
    block(bootstrap),
    '',
    t('### 语言与交互接口', '### Language and interaction helpers'),
    '',
    t('| 名称 | 用法 |', '| API | Use |'),
    '| --- | --- |',
    ...localeApi.map(([name, z, e]) => '| ' + code(name) + ' | ' + t(z, e) + ' |'),
    '',
    t('## 目录', '## Index'),
    '',
  )
  function propTable(props) {
    add(
      t('| 名称 | 类型 | 默认值 | 说明 |', '| Prop | Type | Default | Description |'),
      '| --- | --- | --- | --- |',
    )
    for (const [name, type, initial, z, e] of props)
      add(
        '| ' +
          code(name) +
          ' | ' +
          code(type) +
          ' | ' +
          (initial === null ? t('必填', 'Required') : initial === '—' ? '—' : code(initial)) +
          ' | ' +
          t(z, e) +
          ' |',
      )
  }
  for (const kind of kinds) {
    const page = catalogs[kind]
    add(
      '### ' + kindLabels[kind][index] + ' (' + page.items.length + ')',
      '',
      t('| 分类 | 组件 |', '| Category | Components |'),
      '| --- | --- |',
    )
    for (const { group, items } of page.sections) {
      const url = base + '?lang=' + t('zh', 'en') + catalogPath(kind, group)
      add(
        '| [' +
          groups[group][index] +
          '](' +
          url +
          ') | ' +
          items.map((i) => '[' + i.title[index] + '](#' + i.id + ')').join(' · ') +
          ' |',
      )
    }
    if (kind !== kinds.at(-1)) add('')
  }
  for (const { group, items } of sections) {
    add('', '## ' + groups[group][index])
    for (const item of items) {
      const title = item.title[index]
      add(
        '',
        '<a id="' + item.id + '"></a>',
        '',
        '### ' + title + (title !== item.name ? ' ' + code(item.name) : ''),
        '',
        item.summary[index],
        '',
        item.usage[index],
        '',
      )
      if (item.native)
        add(
          t(
            '支持原生元素 ' + code(item.native) + ' 的常用属性和事件。',
            'Accepts common ' + code(item.native) + ' attributes and events.',
          ),
          '',
        )
      if (item.name === 'Tips')
        add(
          t(
            'reflections 用于 Tips，data-* 属性用于触发元素或容器。',
            'Pass reflections to Tips and add data-* attributes to the trigger or its container.',
          ),
          '',
        )
      propTable(item.props)
      const demos = [null, ...variants(item)]
      for (const [n, demo] of demos.entries()) {
        const title = demo ? demo.title[index] : t('基础用法', 'Basic usage')
        const path = demo ? 'variants/' + demo.file : 'examples/' + item.name
        const source = await read('site/' + path + '.tsx')
        const url = base + (zh ? '?lang=zh' : '?lang=en') + examplePath(item, n)
        const sheets = exampleStyles(item, source)
          .map((s) => code('@eavilo/ui/styles/' + s + '.css'))
          .join(' · ')
        add(
          '',
          '#### ' + title,
          '',
          '[' + t('运行示例', 'Live example') + '](' + url + ')',
          '',
          t('按需加载样式时使用 ', 'For selective styling, import ') + sheets,
          '',
        )
        if (demo?.asset)
          add(
            t(
              '本例使用[静态住宅渲染图](' +
                base +
                demo.asset +
                ')。复制后可通过 image 提供自己的图片，标记和控制面板仅改变本地状态。',
              'This example uses a [static rendering](' +
                base +
                demo.asset +
                '). Pass your own image URL through image. Pins and controls only change local state.',
            ),
            '',
          )
        add(block(source))
      }
    }
  }
  return content.join('\n') + '\n'
}
if (!check) await mkdir('docs', { recursive: true })
for (const [index, name] of ['组件用法', 'Components'].entries()) {
  const file = 'docs/' + name + '.md',
    expected = await generate(index)
  if (check) {
    if ((await read(file)) !== expected) throw Error('Outdated ' + file + '. Run npm run docs.')
  } else await writeFile(file, expected)
  console.log(
    (check ? 'Verified ' : 'Wrote ') +
      file +
      ' · ' +
      components.length +
      ' components, ' +
      (components.length + cases) +
      ' examples',
  )
}
