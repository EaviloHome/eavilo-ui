import { useLocale } from '@eavilo/ui'
import { ArrowRight } from 'lucide-react'
import { version } from '../../package.json'
import {
  archiveName,
  archiveUrl,
  bootstrap,
  buildPackage,
  importStyle,
  installPackage,
  localeApi,
  repositoryUrl,
  releaseUrl,
} from '../catalog/guide'
import { CodeBlock } from '../Code'
export function Guide() {
  const { t } = useLocale()
  return (
    <article className="doc-article doc-guide">
      <h1>{t('快速开始', 'Quick start')}</h1>
      <p className="article-lead">
        {t(
          '在 React 项目中使用 Eavilo UI 的组件、交互行为和深色主题。',
          'Use Eavilo UI components, shared interactions and the dark theme in a React project.',
        )}
      </p>
      <section>
        <h2>{t('安装组件库', 'Install the library')}</h2>
        <p>
          {t(
            '在使用 React 19 和 React DOM 19 的项目目录中运行以下命令。npm 会从 GitHub Releases 安装指定版本的组件库，并安装配套的 Lucide 图标。',
            'Run this in a project with React 19 and React DOM 19. npm installs the versioned component package from GitHub Releases along with its Lucide icons.',
          )}
        </p>
        <CodeBlock text={installPackage(version)} language="Shell" />
        <p>
          <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
            {t('GitHub 源码', 'GitHub source')}
          </a>
          {' · '}
          <a href={releaseUrl(version)} target="_blank" rel="noopener noreferrer">
            {t('版本说明', 'Release notes')}
          </a>
          {' · '}
          <a href={archiveUrl(version)}>{t('下载安装包', 'Download package')}</a>
        </p>
        <details className="doc-disclosure">
          <summary>{t('从本地文件安装或运行源码', 'Install a local archive or run the source')}</summary>
          <p>
            {t(
              '已下载 .tgz 文件时，把它放在目标项目根目录，再执行以下命令。',
              'To install a downloaded .tgz file, place it in your project root and run this command.',
            )}
          </p>
          <CodeBlock
            text={'npm install lucide-react@^1.92.0 ./' + archiveName(version)}
            language="Shell"
          />
          <p>
            {t(
              '如需修改组件或运行示例站，请使用 Node.js 24 或更新版本。',
              'Use Node.js 24 or later to edit components or run the catalog locally.',
            )}
          </p>
          <CodeBlock text={buildPackage} language="Shell" />
        </details>
      </section>
      <section>
        <h2>{t('挂载第一个按钮', 'Render a button')}</h2>
        <p>
          {t(
            '在应用入口一次性加载全局样式和字体。initLocale() 负责设置语言，Tips 在应用根部统一处理工具提示。',
            'Load global styles and fonts once at the entry point. Initialize the language with initLocale() and mount one Tips at the root.',
          )}
        </p>
        <CodeBlock text={bootstrap} label="main.tsx" />
      </section>
      <section>
        <h2>{t('按需加载样式', 'Load styles selectively')}</h2>
        <p>
          {t(
            '基础样式包含全局重置、字体和主题变量。先加载 base，再加载所需组件的样式，最后加载业务布局。详情页列出了各组件的样式依赖。',
            'The base stylesheet includes global resets, fonts and theme variables. Load base first, then component styles, followed by application layout. Each detail page lists its dependencies.',
          )}
        </p>
        <CodeBlock text={importStyle} />
      </section>
      <section>
        <h2>{t('语言与偏好', 'Language preferences')}</h2>
        <p>
          {t(
            '首次打开默认使用简体中文。链接中的 ?lang=en 或 ?lang=zh 优先于本地偏好，读取后会从地址中移除。跨站链接由使用方生成。',
            'Simplified Chinese is the default. A link containing ?lang=en or ?lang=zh overrides the saved preference and is cleaned up after reading. Cross-site navigation stays in the application.',
          )}
        </p>
        <dl className="doc-defs">
          {localeApi.map(([api, z, e]) => (
            <div key={api}>
              <dt>
                <code>{api}</code>
              </dt>
              <dd>{t(z, e)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>{t('预览与业务的边界', 'Examples and application behavior')}</h2>
        <p>
          {t(
            '示例仅在浏览器中使用临时数据，不连接账户、计费或设备服务。点击重置图标可恢复示例的初始值。语言和视图偏好会保存在本机。',
            'Examples use temporary browser state with no account, billing or device connections. Reset restores the initial values. Language and view preferences persist on this device.',
          )}
        </p>
        <a className="doc-forward" href="#/components">
          {t('浏览全部组件', 'Explore all components')}
          <ArrowRight size={16} />
        </a>
      </section>
    </article>
  )
}
