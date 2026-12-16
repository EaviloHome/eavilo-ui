import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Keep the notices for the actual bundled runtime, icons and fonts with both catalog builds.
export async function notices() {
  const licenses = new Map()
  for (const name of ['react', 'react-dom', 'scheduler', 'lucide-react', '@fontsource-variable/inter']) {
    const dir = 'node_modules/' + name + '/'
    const { version } = JSON.parse(await readFile(dir + 'package.json', 'utf8'))
    const text = (await readFile(dir + 'LICENSE', 'utf8')).trim()
    const modules = licenses.get(text) ?? []
    modules.push(name + ' ' + version)
    licenses.set(text, modules)
  }
  const entries = [...licenses].map(
    ([body, names]) => '## ' + names.join(', ') + '\n\n```text\n' + body + '\n```\n',
  )
  const license = await readFile('LICENSE.md', 'utf8')
  const branding = await readFile('BRANDING.md', 'utf8')
  return (
    '# Eavilo UI · Notices\n\n```text\n' +
    license +
    '```\n\n' +
    branding +
    '\n\n## Third-party notices\n\n' +
    entries.join('\n')
  )
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await writeFile('site-dist/ThirdParty.md', await notices())
