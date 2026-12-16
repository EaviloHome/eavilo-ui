export const repositoryUrl = 'https://github.com/EaviloHome/eavilo-ui'
export const releaseUrl = (version: string) => repositoryUrl + '/releases/tag/v' + version
export const archiveName = (version: string) => 'eavilo-ui-' + version + '.tgz'
export const archiveUrl = (version: string) =>
  repositoryUrl + '/releases/download/v' + version + '/' + archiveName(version)
export const installPackage = (version: string) =>
  'npm install lucide-react@^1.92.0 ' + archiveUrl(version)
export const buildPackage = `git clone https://github.com/EaviloHome/eavilo-ui.git
cd eavilo-ui
npm ci
npm run dev`
export const bootstrap = `import { createRoot } from 'react-dom/client'
import { Button, Language, Tips, initLocale, useLocale } from '@eavilo/ui'
import '@eavilo/ui/styles.css'

initLocale()

function App() {
  const { t } = useLocale()
  return (
    <>
      <Language />
      <Button type="button" variant="primary">
        {t('保存草稿', 'Save draft')}
      </Button>
      <Tips />
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)`
export const importStyle = `import '@eavilo/ui/styles/base.css'
import '@eavilo/ui/styles/layout.css'
import '@eavilo/ui/styles/fields.css'`
export const localeApi = [
  [
    'initLocale()',
    '在挂载应用前读取语言偏好并同步文档语言。',
    'Read the language preference and set the document language before mounting.',
  ],
  ["setLocale('zh' | 'en')", '直接选择简体中文或英语。', 'Set Simplified Chinese or English.'],
  [
    'useLocale()',
    '返回 zh、t、toggle。切换语言后自动更新。',
    'Get zh, t and toggle, with updates when the language changes.',
  ],
  ['tr(zh, en)', '在 React 外按当前语言选择文字。', 'Select text by locale outside React.'],
  ['zhNow()', '返回当前是否为简体中文。', 'Check if the current language is Simplified Chinese.'],
  ['swapLocale()', '在两种语言间切换。', 'Toggle between the two languages.'],
] as const
