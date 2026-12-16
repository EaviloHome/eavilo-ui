import { useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronRight, Code2, RotateCcw } from 'lucide-react'
import { Button, Icon, useLocale } from '@eavilo/ui'
import { componentPath, components, exampleStyles } from '../catalog'
import { variants, examplePath, type ExampleApi } from '../catalog/variants'
import { groups, type Item } from '../catalog/schema'
import { groupPath } from '../navigation'
import { example } from '../examples'
import { Stage } from './Gallery'
import { CodeBlock, CopyCode } from '../Code'
function Props({ item, nested = false }: { item: ExampleApi; nested?: boolean }) {
  const { t } = useLocale()
  const attrs = item.name === 'Tips'
  return (
    <section className="doc-api">
      <h2>
        {nested
          ? t('自定义子项', 'Custom children') + ' · ' + item.name
          : attrs
            ? t('触发元素属性', 'Trigger attributes')
            : t('参数与事件', 'Props and events')}
      </h2>
      {nested && <p>{t(...item.usage)}</p>}
      {item.native && (
        <p>
          {t('同时支持原生元素 ', 'Supports native ')}
          <code>{item.native}</code>
          {t(' 的常用属性和事件。', ' attributes and events.')}
        </p>
      )}
      <div className="doc-table-frame">
        <table>
          <thead>
            <tr>
              <th scope="col">{t('名称', 'Name')}</th>
              <th scope="col">{t('类型', 'Type')}</th>
              <th scope="col">{t('默认值', 'Default')}</th>
              <th scope="col">{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {item.props.map(([name, type, initial, zh, en]) => (
              <tr key={name}>
                <th scope="row">
                  <code>{name}</code>
                </th>
                <td>
                  <code>{type}</code>
                </td>
                <td>
                  {initial === null ? (
                    <b className="doc-required">{t('必填', 'Required')}</b>
                  ) : (
                    <code>{initial}</code>
                  )}
                </td>
                <td>{t(zh, en)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
export function Detail({ item, variant }: { item: Item; variant: number }) {
  const { t } = useLocale()
  const [revision, reset] = useState(0)
  const [open, show] = useState(false)
  const prev = components[components.indexOf(item) - 1],
    next = components[components.indexOf(item) + 1]
  const { source, alternate, image } = example(item, variant)
  const cases = variants(item)
  const title = t(...item.title)
  const imports = [item.name, alternate?.api?.name].filter(Boolean).join(', ')
  const statement = 'import { ' + imports + " } from '@eavilo/ui'"
  return (
    <article className="doc-article doc-detail">
      <nav className="doc-trail" aria-label={t('当前位置', 'Breadcrumbs')}>
        <a href={groupPath()}>{t('组件总览', 'Overview')}</a>
        <ChevronRight size={14} />
        <a href={groupPath(item.group)}>{t(...groups[item.group])}</a>
      </nav>
      <h1>
        {title}
        {title !== item.name && <code lang="en">{item.name}</code>}
      </h1>
      <p className="article-lead">{t(...item.summary)}</p>
      {cases.length > 0 && (
        <nav aria-label={t('示例选择', 'Example selection')} className="doc-cases">
          <a href={componentPath(item)} aria-current={variant === 0 ? 'page' : undefined}>
            {t('基础用法', 'Basic usage')}
          </a>
          {cases.map((entry, i) => (
            <a
              key={entry.file}
              href={examplePath(item, i + 1)}
              aria-current={variant === i + 1 ? 'page' : undefined}
            >
              {t(...entry.title)}
            </a>
          ))}
        </nav>
      )}
      <div className="doc-demo" data-glass="card">
        <div className="doc-demo-head">
          <h2>{t('交互示例', 'Live example')}</h2>
          <div className="doc-demo-actions" data-tools>
            <Icon
              icon={RotateCcw}
              size={15}
              label={t('重置示例', 'Reset example')}
              className="small"
              onClick={() => reset(revision + 1)}
            />
            <CopyCode key={variant} text={source} compact />
            <Button
              type="button"
              variant="plain"
              size="small"
              aria-expanded={open}
              onClick={() => show(!open)}
              aria-controls="example-source"
            >
              <Code2 size={16} />
              {open ? t('收起代码', 'Hide code') : t('查看代码', 'View code')}
            </Button>
          </div>
        </div>
        <Stage item={item} variant={variant} key={variant + '-' + revision} />
        <div className="doc-demo-import" hidden={open}>
          <code lang="en">{statement}</code>
          <CopyCode text={statement} title={t('复制导入语句', 'Copy import')} compact />
        </div>
        <div id="example-source" hidden={!open}>
          <CodeBlock key={variant} text={source} />
        </div>
      </div>
      {alternate?.asset && (
        <p className="doc-usage">
          {t(
            '背景为静态住宅渲染图。点击标记切换设备，开关只改变标记和面板状态。复制示例时可传入自己的图片地址，或下载',
            'The background is static. Pick a pin to inspect it. Switching power updates only the marker and panel. Pass your own image URL or download the ',
          )}
          <a href={image} download={alternate.asset.split('/').pop()}>
            {t('样板房图片', 'sample image')}
          </a>
          {t('。', '.')}
        </p>
      )}
      <p className="doc-usage">{t(...item.usage)}</p>
      <Props item={item} />
      {alternate?.api && <Props item={alternate.api} nested />}
      <div className="doc-style-note">
        <h2>{t('样式引入', 'Styles')}</h2>
        <p>
          {t(
            '入口已引入完整样式时，无需重复导入。按需加载时，当前示例使用以下文件。',
            'With the full stylesheet loaded, no further imports are needed. For selective loading, this example uses the following files.',
          )}
        </p>
        <CodeBlock
          text={exampleStyles(item, source)
            .map((sheet) => "import '@eavilo/ui/styles/" + sheet + ".css'")
            .join('\n')}
        />
      </div>
      <nav className="doc-turn" aria-label={t('相邻组件', 'Adjacent components')}>
        {prev && (
          <a href={componentPath(prev)}>
            <ArrowLeft size={16} />
            {t(...prev.title)}
          </a>
        )}
        {next && (
          <a href={componentPath(next)}>
            {t(...next.title)}
            <ArrowRight size={16} />
          </a>
        )}
      </nav>
    </article>
  )
}
