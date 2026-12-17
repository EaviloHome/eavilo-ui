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
    name: 'Scrollbar',
    title: ['滚动条', 'Scrollbar'],
    summary: [
      '细滚动条浮在内容边缘，不占布局宽度。指针靠近时滑块变粗并显示底槽，拖动时颜色加深。横向滚动条贴在可见区域底部。',
      'A thin scrollbar overlays the content without taking up space. Move near the edge to widen the thumb and reveal the track. Drag to darken the thumb. The horizontal track stays at the bottom of the visible area.',
    ],
    usage: [
      '将 Scrollbar 作为滚动容器的最后一个子元素。限制容器尺寸并设置 overflow: auto，配合 tabIndex={0} 和无障碍名称，方便键盘用户滚动。整页滚动时在应用根部挂载一次并启用 page。默认根据浏览器原生滚动条是否占位推断系统偏好，无法直接区分鼠标和触控板。',
      'Place Scrollbar as the last child of a size-constrained container with overflow: auto. Give the container an accessible name and tabIndex={0} for keyboard scrolling. For the whole document, mount it once at the app root with page enabled. The default mode infers system preferences from whether native scrollbars reserve space. It cannot directly identify a mouse or trackpad.',
    ],
    props: [
      [
        'page',
        'boolean',
        'false',
        '启用后跟随文档滚动。默认跟随直接父元素。',
        'Follow document scrolling. By default the scrollbar follows its parent element.',
      ],
      [
        'visibility',
        "'system' | 'always' | 'scroll'",
        "'system'",
        'system 在原生滚动条占位时常显，否则按 scroll 处理。always 常显，scroll 在滚动或指针靠近边缘时显示。',
        'Use always to keep the bar visible or scroll to show it on scroll or edge hover. The system mode uses always when native scrollbars take up space and scroll otherwise.',
      ],
      [
        'minThumbSize',
        'number',
        '24',
        '滑块的最小长度，单位为 px。轨道过短时会为拖动留出空间。',
        'Minimum thumb length in pixels. Short tracks still leave room to drag.',
      ],
      [
        'maxThumbRatio',
        'number',
        '0.6',
        '限制滑块占轨道的比例，避免内容略微溢出时滑块几乎填满轨道。最小长度优先。',
        'Cap the fraction of the track covered by the thumb when content barely overflows. The minimum length takes priority.',
      ],
    ],
    keywords: '滚动区域 横向 纵向 吸附 触控板 鼠标 scroll area overflow overlay thumb track sticky',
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
