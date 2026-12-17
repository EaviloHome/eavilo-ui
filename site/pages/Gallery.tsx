import { useState } from 'react'
import { Button, Icon, useLocale } from '@eavilo/ui'
import { ArrowUpRight, LayoutGrid, Rows3, RotateCcw, SearchX } from 'lucide-react'
import { componentPath, groupNames, components } from '../catalog'
import { groups, type Item, type Group } from '../catalog/schema'
import { groupPath } from '../navigation'
import { example } from '../examples'

const wide = new Set([
  'Choice',
  'TreeItem',
  'Input',
  'InlineError',
  'Select',
  'Slider',
  'SplitSlider',
  'Textarea',
  'Switch',
  'Num',
  'TextField',
  'ColorPicker',
  'Swatches',
  'Stack',
  'Scrollbar',
  'Fold',
  'Row',
  'Inline',
  'PowerRow',
  'DeviceGroup',
  'DeviceRow',
  'RangeField',
  'TonePicker',
  'Thermostat',
  'MenuItem',
  'Hint',
  'Failed',
  'Loader',
  'Waiting',
  'FocusPanel',
])
export function Stage({ item, variant = 0 }: { item: Item; variant?: number }) {
  const { Component, alternate, image } = example(item, variant)
  return (
    <div className="doc-stage" data-demo={item.id} data-variant={alternate?.file}>
      <div
        className={'doc-preview' + (alternate?.wide ? ' expanded' : wide.has(item.name) ? ' wide' : '')}
      >
        <Component image={image} />
      </div>
    </div>
  )
}
export function Gallery({
  title,
  items,
  query,
  list,
  layout,
  active,
  clear,
}: {
  title: string
  items: Item[]
  query: string
  list: boolean
  layout: (value: boolean) => void
  active?: Group
  clear: () => void
}) {
  const { t, zh } = useLocale()
  const [revision, reset] = useState(0)
  const searching = !!query.trim()
  const n = items.length
  return (
    <section className="gallery">
      <div className="gallery-head">
        <div>
          <h1>{title}</h1>
          <p aria-live="polite">
            {searching
              ? t(
                  '“' + query.trim() + '” 的匹配组件共 ' + n + ' 个。',
                  n + ' ' + (n === 1 ? 'match' : 'matches') + ' for “' + query.trim() + '”.',
                )
              : t(
                  '直接操作预览，点击组件名称查看示例代码和参数。',
                  'Try a live preview, then open a component for code and props.',
                )}
          </p>
        </div>
        <div className="gallery-actions" data-tools>
          <Icon
            icon={RotateCcw}
            label={t('重置示例', 'Reset examples')}
            onClick={() => reset(revision + 1)}
            size={16}
          />
          <span />
          <Icon
            icon={LayoutGrid}
            label={t('网格视图', 'Grid view')}
            active={!list}
            onClick={() => layout(false)}
            size={16}
          />
          <Icon
            icon={Rows3}
            label={t('列表视图', 'List view')}
            active={list}
            onClick={() => layout(true)}
            size={17}
          />
        </div>
      </div>
      {!searching && (
        <nav className="doc-filters" aria-label={t('组件分类', 'Component categories')}>
          <a href={groupPath()} aria-current={!active ? 'page' : undefined}>
            {t('全部', 'All')}
            <span className="numeric">{components.length}</span>
          </a>
          {groupNames.map((group) => (
            <a key={group} href={groupPath(group)} aria-current={active === group ? 'page' : undefined}>
              {t(...groups[group])}
            </a>
          ))}
        </nav>
      )}
      {n === 0 ? (
        <div className="doc-empty">
          <SearchX size={32} />
          <h2>{t('没有匹配的组件', 'No components found')}</h2>
          <p>{t('试试“灯光”“按钮”或 “Slider”。', 'Try “light”, “button” or “Slider”.')}</p>
          <Button type="button" onClick={clear}>
            {t('清空搜索', 'Clear search')}
          </Button>
        </div>
      ) : (
        <div className={'doc-gallery' + (list ? ' as-list' : '')} key={revision}>
          {items.map((item) => (
            <article key={item.id} className="doc-card" data-glass="card">
              <Stage item={item} />
              <a className="doc-card-caption" href={componentPath(item)}>
                <div>
                  <h2>
                    {t(...item.title)}
                    {(zh || item.title[1] !== item.name) && <code lang="en">{item.name}</code>}
                  </h2>
                  {list && <p>{t(...item.summary)}</p>}
                </div>
                <ArrowUpRight size={16} aria-hidden />
              </a>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
