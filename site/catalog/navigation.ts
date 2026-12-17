import type { Entry } from './schema.ts'
import { props as p } from './props.ts'
export const navigation: Entry[] = [
  {
    name: 'Segments',
    title: ['分段选择', 'Segments'],
    summary: [
      '把一组互斥视图放在同一条控件中，例如平面、三维和分屏。',
      'Group mutually exclusive views such as plan, model and split view.',
    ],
    usage: [
      '用 options 传入选项，每项提供唯一的 value、可显示图标和文字的 label 以及可选的 disabled。纯图标选项请补充 aria-label。方向键、Home 和 End 可切换选项。',
      'Give each option a unique value, a label with text or icons and an optional disabled flag. Name icon-only options with aria-label. Use arrows, Home and End to switch.',
    ],
    props: [
      ['aria-label', 'string', '—', '分组的无障碍名称。', 'Accessible name of the group.'],
      [
        'options',
        'readonly SegmentOption<V>[]',
        '—',
        '按显示顺序排列的选项，支持原生按钮属性。',
        'Ordered options accepting native button attributes.',
      ],
      [
        'value',
        'V',
        '—',
        '使用 options 时必填，值与选中项对应。',
        'Selected option value. Required with options.',
      ],
      [
        'onValueChange',
        '(value: V) => void',
        '—',
        '使用 options 时必填，接收新选择。',
        'Receives the selection. Required with options.',
      ],
      [
        'children',
        'ReactNode',
        '—',
        '自定义组合时传入 Segment，与 options 二选一。',
        'Use Segment children for custom composition. Omit options in this mode.',
      ],
      p.className,
    ],
    keywords: '分段器 分段选项 单选 Tab 标签页 选项卡 2D 3D 视图 segmented control pressed',
    native: 'div',
    styles: ['layout'],
  },
  {
    name: 'Pop',
    title: ['弹出菜单', 'Popover'],
    summary: [
      '在按钮下方或原位展开操作菜单或选择列表。',
      'Open a menu or short list of choices below or over its trigger.',
    ],
    usage: [
      '切换场景等短菜单适合用 placement="replace"。如果会挡住相邻操作，或需要对照按钮文字，保留默认下拉，并避免外层容器裁切菜单。选择后调用 close()。点击外部、移出焦点或按 Esc 也可关闭。',
      'Use placement="replace" for short menus such as a scene switcher. If nearby controls or the button label need to stay visible, keep the default dropdown and make sure its container does not clip it. Call close() after choosing. Clicking or focusing outside the menu or pressing Escape also closes it.',
    ],
    props: [
      [
        'button',
        '(open: boolean) => ReactNode',
        null,
        '接收当前展开状态，返回触发按钮。',
        'Render the trigger using the open state.',
      ],
      [
        'children',
        'ReactNode | ((close: () => void) => ReactNode)',
        null,
        '可选用函数获取关闭方法。',
        'Use a render function to receive close.',
      ],
      [
        'placement',
        "'below' | 'replace'",
        "'below'",
        '默认在按钮下方展开。replace 覆盖按钮并保留其占位，下方空间不足时向上展开。',
        'The menu opens below the button by default. With replace, it covers the button without shifting nearby controls and can open upward when space is limited.',
      ],
      [
        'side',
        "'start' | 'end'",
        "'end'",
        '按触发按钮的起始边或结束边对齐。',
        'Align with the start or end of the trigger.',
      ],
      p.className,
    ],
    keywords: '气泡 弹出层 菜单 下拉层 原位展开 场景 popup dropdown replace in-place',
  },
  {
    name: 'MenuButton',
    title: ['菜单按钮', 'Menu button'],
    summary: [
      '显示当前菜单名称、图标和展开指示。',
      'Show the current menu label, icon and expansion indicator.',
    ],
    usage: [
      '配合 Pop 的 button 使用。将展开状态传给 expanded，长名称会截断并保留完整标题。',
      'Use as the button of Pop. Pass the open state to expanded. A long name is truncated with its full title available.',
    ],
    props: [
      p.label,
      ['expanded', 'boolean', null, '对应 aria-expanded。', 'Maps to aria-expanded.'],
      ['icon', 'LucideIcon', '—', '按钮左侧的图标。', 'Leading icon.'],
      ['extra', 'ReactNode', '—', '标题后的补充内容。', 'Additional content after the label.'],
    ],
    keywords: '菜单 按钮 下拉 展开 trigger menu',
  },
  {
    name: 'MenuItem',
    title: ['菜单项', 'Menu item'],
    summary: [
      '提供整行可点击的菜单动作，支持前置图标和禁用状态。',
      'Provide a full-width menu action with an optional leading icon.',
    ],
    usage: [
      '默认 type="button"。若选择后需要收起弹出菜单，在 onClick 中调用 Pop 提供的 close。',
      'The default type is button. To dismiss a popover after selection, call the close function from Pop in onClick.',
    ],
    props: [p.click, p.disabled, p.content, p.className],
    keywords: '菜单 操作 列表项 actions menu item',
    native: 'button',
  },
  {
    name: 'TreeItem',
    title: ['对象行', 'Object row'],
    summary: [
      '列出场景中的房间、家具或设备，在右侧显示面积或状态。',
      'Show a room, furnishing or device with a measurement or status on the right.',
    ],
    usage: [
      '单击选择对象，可在 onDoubleClick 中提供定位操作。层级由外层面板或 Fold 管理。只用于打开详情时省略 active。',
      'Click to select. Optionally handle onDoubleClick to locate an item. Manage hierarchy in a panel or Fold. Omit active for a detail link.',
    ],
    props: [
      [
        'active',
        'boolean',
        '—',
        '高亮选中行。省略时作为普通操作按钮。',
        'Mark the selected row. Omit for a regular action button.',
      ],
      p.click,
      [
        'onDoubleClick',
        'MouseEventHandler',
        '—',
        '双击时向调用方传递鼠标事件。',
        'Notify the caller on double click.',
      ],
      p.disabled,
      p.content,
      p.className,
    ],
    keywords: '对象列表 场景树 楼层 面积 object scene tree room item',
    native: 'button',
    styles: ['fields'],
  },
  {
    name: 'FocusPanel',
    title: ['焦点面板', 'Focus panel'],
    summary: [
      '打开侧栏时把焦点移入内容区，关闭时返回触发控件。',
      'Move focus to an auxiliary panel on open and back to its trigger on close.',
    ],
    usage: [
      '面板允许用户继续操作页面。按 Esc 请求关闭，若需要阻止背景操作，请使用 Dialog。',
      'The surrounding page stays interactive. Escape requests closure. Use Dialog when interaction with the background must be blocked.',
    ],
    props: [
      p.accessible,
      [
        'close',
        '() => void',
        null,
        '收到关闭请求后卸载面板。',
        'Unmount the panel when dismissal is requested.',
      ],
      [
        'className',
        'string',
        null,
        '给 aside 指定布局和样式。',
        'Layout and styling class on the aside.',
      ],
      p.children,
    ],
    keywords: '焦点 侧栏 属性栏 侧边栏 抽屉 drawer sidebar focus',
  },
]
