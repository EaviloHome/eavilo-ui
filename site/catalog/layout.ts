import type { Entry } from './schema.ts'
import { props as p } from './props.ts'
export const layout: Entry[] = [
  {
    name: 'Inline',
    title: ['横向排列', 'Inline'],
    summary: [
      '横向排列一组控件，默认垂直居中，间距为 8 px。',
      'Align a row of controls vertically with an 8 px gap.',
    ],
    usage: [
      'between 可将两端的内容分开。小屏内容较长时使用可换行布局，避免裁掉操作。',
      'Use between to separate the two ends. Allow wrapping when content could overflow on small screens.',
    ],
    props: [
      ['between', 'boolean', 'false', '使用两端对齐。', 'Distribute items across the row.'],
      p.children,
      p.className,
    ],
    keywords: '布局 水平 flex 行 横排 gap row',
    native: 'div',
    styles: ['layout'],
  },
  {
    name: 'Stack',
    title: ['纵向排列', 'Stack'],
    summary: [
      '垂直组织表单字段或设置项，相邻内容间距为 16 px。',
      'Stack form fields or settings with a 16 px gap.',
    ],
    usage: [
      '需要一起禁用内部表单控件时使用 as="fieldset" 和 disabled。',
      'Use as="fieldset" with disabled to disable nested form controls as a group.',
    ],
    props: [
      ['as', "'div' | 'fieldset'", "'div'", '选择根元素。', 'Choose the root element.'],
      ['disabled', 'boolean', 'false', '仅在 fieldset 下生效。', 'Available for fieldsets only.'],
      p.children,
      p.className,
    ],
    keywords: '堆叠 列 竖排 垂直 表单 column flex',
    native: 'div / fieldset',
  },
  {
    name: 'Surface',
    title: ['浮层容器', 'Surface'],
    summary: [
      '为工具条、面板或组合控件提供统一的背景、阴影和圆角。',
      'Apply the shared elevated surface, shadow and radius to panels or toolbars.',
    ],
    usage: [
      '容器内边距由使用方设置。缩放读数使用 RollingNumber，数字滚动后回弹，百分号保持原位。工具条图标共用 data-tools 提示组。',
      'Set padding to suit the content. RollingNumber rolls and settles the zoom digits while the percent sign stays upright. Group toolbar tooltips with data-tools.',
    ],
    props: [p.children, p.className, p.style],
    keywords: '面板 容器 背景 卡片 阴影 panel card toolbar',
    native: 'div',
  },
  {
    name: 'Row',
    title: ['属性行', 'Property row'],
    summary: [
      '把属性名称和对应的值或控件分列在同一行。',
      'Pair a property name with a value or control on the same row.',
    ],
    usage: [
      'title 用于显示属性名。可交互的子元素仍需自己的 label 或 aria-label。',
      'The title is visible text. Give an interactive child its own label or aria-label.',
    ],
    props: [['title', 'string', null, '左侧属性名称。', 'Property name on the left.'], p.children],
    keywords: '属性 行 左右 键值对 property inspector',
    styles: ['fields'],
  },
  {
    name: 'Fold',
    title: ['折叠区块', 'Collapsible section'],
    summary: [
      '将相关属性放入可展开的分组，标题可以显示项目数量。',
      'Group related content under a collapsible heading with an optional count.',
    ],
    usage: [
      '按钮会同步 aria-expanded。关闭时卸载内部内容，需要保留的编辑状态放到父级。',
      'The button exposes aria-expanded. Children unmount on collapse, so store persistent edits in the parent.',
    ],
    props: [
      p.label,
      ['count', 'number', '—', '标题后显示的数量。', 'Number alongside the title.'],
      ['initial', 'boolean', 'false', '首次挂载时展开。', 'Expand on first mount.'],
      p.children,
    ],
    keywords: '折叠面板 展开 树状 collapse accordion tree',
    styles: ['fields'],
  },
]
