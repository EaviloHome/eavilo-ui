import { spawnSync } from 'node:child_process'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
const root = fileURLToPath(new URL('../', import.meta.url))
process.chdir(root)
const require = createRequire(import.meta.url)
await rm('dist', { recursive: true, force: true })
const result = spawnSync(
  process.execPath,
  [require.resolve('typescript/bin/tsc'), '-p', 'tsconfig.lib.json'],
  { stdio: 'inherit' },
)
if (result.status !== 0) process.exit(result.status ?? 1)
const {
  name,
  version,
  description,
  license,
  homepage,
  repository,
  bugs,
  keywords,
  sideEffects,
  peerDependencies,
  dependencies,
} = JSON.parse(await readFile('package.json', 'utf8'))
const pkg = {
  name,
  version,
  description,
  license,
  homepage,
  repository,
  bugs,
  keywords,
  type: 'module',
  sideEffects,
  main: './index.js',
  types: './index.d.ts',
  exports: {
    '.': { types: './index.d.ts', import: './index.js', default: './index.js' },
    './styles.css': './styles/index.css',
    './styles/*.css': './styles/*.css',
    './package.json': './package.json',
  },
  dependencies,
  peerDependencies,
}
await mkdir('dist', { recursive: true })
await cp('src/styles', 'dist/styles', { recursive: true })
await cp('src/assets', 'dist/assets', { recursive: true })
await writeFile('dist/package.json', JSON.stringify(pkg, null, 2) + '\n')
for (const file of ['README.md', 'README.zh-CN.md']) {
  const content = (await readFile(file, 'utf8')).replaceAll(
    '](docs/images/',
    '](https://raw.githubusercontent.com/EaviloHome/eavilo-ui/v' + version + '/docs/images/',
  )
  await writeFile('dist/' + file, content)
}
for (const file of ['LICENSE.md', 'BRANDING.md', 'CONTRIBUTING.md']) await cp(file, 'dist/' + file)
for (const name of ['组件用法.md', 'Components.md']) await cp('docs/' + name, 'dist/docs/' + name)
console.log('Built ' + name + ' ' + version + ' · ESM, CSS, type declarations')
