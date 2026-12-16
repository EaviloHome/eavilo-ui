export const repositoryUrl = 'https://github.com/EaviloHome/eavilo-ui'
export const releaseUrl = (version: string) => repositoryUrl + '/releases/tag/v' + version
export const installRelease = (version: string) =>
  `npm install --save-exact ${repositoryUrl}/releases/download/v${version}/eavilo-ui-${version}.tgz`
export const npmUrl = 'https://www.npmjs.com/package/@eavilo/ui'
export const installPackage = 'npm install @eavilo/ui'
export const installVersion = (version: string) => 'npm install --save-exact @eavilo/ui@' + version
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
    '读取 locale、zh、t 和兼容旧代码的 toggle。新入口使用 Language 选择语言。',
    'Read locale, zh, t and the legacy toggle. Use Language for new pickers.',
  ],
  ['tr(zh, en)', '在 React 外按当前语言选择文字。', 'Select text by locale outside React.'],
  ['getLocale()', '读取当前语言代码，用于站点间链接。', 'Read the locale code for cross-site links.'],
  ['zhNow()', '返回当前是否为简体中文。', 'Check if the current language is Simplified Chinese.'],
  ['swapLocale()', '兼容旧代码的双语切换。', 'Legacy shortcut for switching between two languages.'],
  [
    'useIndicator(ref, selector)',
    '为相对定位的 selection-track 容器指定选中按钮选择器，搭配 layout.css 使用。',
    'Pass a ref to a positioned selection-track and a selector for its active button. Import layout.css.',
  ],
] as const
