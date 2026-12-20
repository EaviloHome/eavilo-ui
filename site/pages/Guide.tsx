import { useLocale } from '@eavilo/ui'
import { ArrowRight } from 'lucide-react'
import { version } from '../../package.json'
import {
  npmUrl,
  installVersion,
  bootstrap,
  buildPackage,
  importStyle,
  installPackage,
  installRelease,
  localeApi,
  repositoryUrl,
  releaseUrl,
} from '../catalog/guide'
import { catalogPath } from '../catalog'
import { kinds, kindLabels } from '../catalog/schema'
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
      <section className="doc-install">
        <h2>{t('安装组件库', 'Install the library')}</h2>
        <p>
          {t(
            `在 React 19 和 React DOM 19 项目中运行以下命令，从 GitHub Release 安装本站使用的 v${version}。npm 会同时安装图标和字体。`,
            `Run this in your React 19 and React DOM 19 project to install v${version} from GitHub Releases. npm also installs the icons and fonts.`,
          )}
        </p>
        <CodeBlock
          text={installRelease(version)}
          language="Shell"
          label={`GitHub Release · v${version}`}
        />
        <p>
          <a href={npmUrl} target="_blank" rel="noopener noreferrer">
            {t('npm 包', 'npm package')}
          </a>
          {' · '}
          <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
            {t('GitHub 源码', 'GitHub source')}
          </a>
          {' · '}
          <a href={releaseUrl(version)} target="_blank" rel="noopener noreferrer">
            {t('版本说明', 'Release notes')}
          </a>
        </p>
        <details className="doc-disclosure">
          <summary>
            {t('从 npm 仓库安装或运行源码', 'Install from the npm registry or run the source')}
          </summary>
          <p>
            {t(
              '以下命令安装 npm 中标记为 latest 的版本，可能与本站版本不同。',
              'This installs the version tagged latest on npm, which may differ from this catalog.',
            )}
          </p>
          <CodeBlock text={installPackage} language="Shell" />
          <p>
            {t(
              `如需锁定版本，请先确认 npm 已列出 v${version}，再运行以下命令。`,
              `To pin this release, first check that npm lists v${version}, then run this command.`,
            )}
          </p>
          <CodeBlock text={installVersion(version)} language="Shell" />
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
            '在应用入口一次性加载全局样式和字体。initLocale() 负责设置语言，Tips 在应用根部统一处理工具提示与玻璃高光。',
            'Load global styles and fonts once at the entry point. Initialize the language with initLocale() and mount one Tips at the root for tooltips and pointer highlights.',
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
        <h2>{t('语言与交互', 'Language and interaction')}</h2>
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
        <div className="catalog-links">
          {kinds.map((kind) => (
            <a key={kind} className="doc-forward" href={catalogPath(kind)}>
              {t(...kindLabels[kind])}
              <ArrowRight size={16} />
            </a>
          ))}
        </div>
      </section>
    </article>
  )
}
