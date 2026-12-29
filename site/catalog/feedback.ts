import type { Entry, Prop } from './schema.ts'
import { props as p } from './props.ts'
const fullLogo: Prop = [
  'fullLogo',
  'boolean',
  'false',
  '在图形右侧显示静止的 Eavilo 字标。',
  'Show the stationary Eavilo wordmark to the right of the symbol.',
]

export const feedback: Entry[] = [
  {
    name: 'RollingNumber',
    kind: 'basic',
    title: ['滚动数字', 'Rolling number'],
    summary: [
      '数字增大时向上滚动，减小时向下滚动，到达新值后轻轻回弹。',
      'Digits roll up on increases and down on decreases, then settle with a small rebound.',
    ],
    usage: [
      '把单位传给 suffix。相同位数下只有变化的数字滚动。首屏和减弱动态效果模式直接显示当前值。',
      'Keep units in suffix. Only changed digits move when the format stays the same. The first render and reduced motion show the value immediately.',
    ],
    props: [
      ['value', 'number', null, '当前读数。', 'Current reading.'],
      ['suffix', 'string', '—', '固定单位，例如 ° 或 %。', 'Stationary unit such as ° or %.'],
    ],
    keywords: '数字 滚动 弹跳 读数 温度 缩放 counter digits odometer',
  },
  {
    name: 'Dialog',
    kind: 'basic',
    title: ['对话框', 'Dialog'],
    summary: [
      '在模态窗口中确认重要操作或输入少量信息。',
      'Collect a short input or confirm an important action in a modal window.',
    ],
    usage: [
      '通过条件渲染打开和关闭。用 data-autofocus 标识初始焦点。按 Esc、点击背景或关闭按钮都会调用 onClose。打开多层对话框时，按一次 Esc 只关闭最上层，焦点回到打开它的控件。',
      'Mount conditionally and add data-autofocus to the initial control. Escape, backdrop clicks and the close button call onClose. For nested dialogs, Escape closes only the top dialog and returns focus to its trigger.',
    ],
    props: [
      ['title', 'string', null, '对话框标题与无障碍名称。', 'Dialog heading and accessible name.'],
      ['subtitle', 'string', '—', '标题下方的说明。', 'Description under the title.'],
      ['onClose', '() => void', null, '在父组件中关闭对话框。', 'Dismiss the dialog in the parent.'],
      p.children,
      p.className,
    ],
    keywords: '模态框 对话框 弹窗 弹出 modal confirm',
  },
  {
    name: 'DialogActions',
    kind: 'basic',
    title: ['对话框操作区', 'Dialog actions'],
    summary: [
      '把取消和确认按钮排列在对话框底部，窄屏时自动换行。',
      'Align secondary and primary actions at the foot of a dialog, wrapping as needed.',
    ],
    usage: [
      '把确认按钮放在后方。表单中的取消按钮设置 type="button"。',
      'Place confirmation last. Set type="button" on a cancel action inside a form.',
    ],
    props: [p.children, p.className],
    keywords: '对话框 按钮组 确定 取消 footer confirm',
    native: 'div',
  },
  {
    name: 'Tips',
    kind: 'basic',
    title: ['工具提示', 'Tooltip'],
    summary: [
      '为同一工具栏中的控件提供悬停和键盘提示。',
      'Provide hover and keyboard hints for a group of controls.',
    ],
    usage: [
      '在应用根部挂载一次 Tips 即可，模态对话框内的按钮也能显示提示。鼠标首次停留 500 ms 显示，同组 400 ms 内切换免等待。键盘聚焦直接提示，触屏操作无需悬停。',
      'Mount Tips once near the root to show hints on the page and inside modal dialogs. The first hover takes 500 ms and switching within 400 ms is immediate in the same group. Keyboard focus shows hints immediately. Touch actions work without hovering.',
    ],
    props: [
      [
        'reflections',
        'boolean',
        'true',
        '在 Tips 上关闭鼠标跟随高光时，悬停和键盘提示仍然可用。',
        'Set to false on Tips to stop pointer highlights while keeping hover and keyboard hints.',
      ],
      ['data-tip', 'string', null, '加在触发元素上的提示文字。', 'Hint text on the trigger.'],
      ['data-keyhint', 'string', '—', '加在触发元素上的按键提示。', 'Key hint on the trigger.'],
      ['data-tools', 'string', '—', '加在容器上的分组标记。', 'Grouping attribute on a container.'],
    ],
    keywords: '提示框 hover 气泡 快捷键 tooltip shortcut',
  },
  {
    name: 'Toast',
    kind: 'basic',
    title: ['轻提示', 'Toast'],
    summary: [
      '在页面上方短暂反馈操作结果，保留当前操作位置。',
      'Announce a result near the top of the screen without moving focus.',
    ],
    usage: [
      '显示时间和关闭操作由父组件负责。普通消息用 status，需要立即注意的错误用 error。',
      'Control duration and dismissal in the parent. Use status for routine updates and error for urgent failures.',
    ],
    props: [
      [
        'error',
        'boolean',
        'false',
        '使用错误色，默认角色从 status 改为 alert。',
        'Use error styling and switch the default role from status to alert.',
      ],
      p.children,
      p.className,
    ],
    keywords: '消息 通知 轻提示 message notification status alert',
    native: 'div',
    styles: ['feedback'],
  },
  {
    name: 'Hint',
    kind: 'basic',
    wide: true,
    title: ['辅助说明', 'Hint'],
    summary: [
      '在字段、操作或金额附近补充简短说明。',
      'Add short contextual help near a field, action or amount.',
    ],
    usage: [
      '给说明设置 id 后，可在相关控件上用 aria-describedby 建立关联。',
      'Give the hint an id and reference it with aria-describedby on its control.',
    ],
    props: [
      p.content,
      [
        'id',
        'string',
        '—',
        '供相关控件引用的唯一标识。',
        'A unique identifier for associated controls.',
      ],
      p.className,
    ],
    keywords: '说明 备注 提示 辅助文字 info helper',
    native: 'p',
    styles: ['feedback'],
  },
  {
    name: 'InlineError',
    kind: 'basic',
    wide: true,
    title: ['行内错误', 'Inline error'],
    summary: [
      '在出现问题的操作或输入框附近说明原因和恢复方式。',
      'Place an error and a recovery step next to the affected action or field.',
    ],
    usage: [
      '发生错误时挂载，恢复后移除。关联表单字段时，可用 id 配合字段的 aria-describedby。',
      'Mount on error and remove after recovery. Use an id with aria-describedby to connect the message to its field.',
    ],
    native: 'p / small / div',
    keywords: '行内 表单 失败 校验 alert validation error',
    props: [
      [
        'as',
        "'p' | 'small' | 'div'",
        "'p'",
        '选择与页面结构匹配的根元素。',
        'Choose a root element that fits the page.',
      ],
      p.children,
      ['id', 'string', '—', '供相关字段引用。', 'Identifier for an associated control.'],
      p.className,
    ],
  },
  {
    name: 'Spinner',
    kind: 'basic',
    title: ['加载指示器', 'Spinner'],
    summary: ['在按钮或局部区域表示正在处理。', 'Indicate progress in a button or a small region.'],
    usage: [
      '仅显示转圈时提供 role="status" 和 aria-label。已有文字说明时用 aria-hidden 隐藏装饰图形。',
      'For a standalone spinner, set role="status" and aria-label. Hide the decoration with aria-hidden when a visible label is present.',
    ],
    props: [
      ['as', "'span' | 'i'", "'span'", '选择内联根元素。', 'Choose the inline root element.'],
      p.className,
      ['aria-label', 'string', '—', '可访问的加载说明。', 'Accessible progress description.'],
    ],
    keywords: '转圈 加载中 等待 busy loading progress',
    native: 'span / i',
    styles: ['feedback'],
  },
  {
    name: 'Loader',
    kind: 'basic',
    wide: true,
    title: ['品牌加载动画', 'Brand loader'],
    summary: [
      '用实际进度控制 Eavilo 标志的填充过程。进度未知时可循环播放。',
      'Build the Eavilo symbol as a task advances, or loop the animation when progress is unknown.',
    ],
    usage: [
      '将任务百分比传给 progress。0% 显示轮廓，100% 显示实心标志，可以回退或归零。省略 progress 时循环播放。开启减少动态效果后，受控图形仍按进度更新，循环动画显示静态标志。',
      'Pass the task percentage to progress. The outline at 0% fills to a solid symbol at 100%. You can seek back or reset to zero. Omit progress to loop. With reduced motion, the symbol follows the supplied value and the built-in loop shows a still logo.',
    ],
    props: [
      [
        'progress',
        'number',
        '—',
        '按 0–100 限制百分比，支持小数。',
        'Task percentage, clamped to 0–100. Fractions are supported.',
      ],
      fullLogo,
      [
        'size',
        'number',
        '42',
        '图形高度，单位为 px。完整 Logo 按比例加宽。',
        'Symbol height in pixels. The full logo widens proportionally.',
      ],
      [
        'src',
        'string',
        'loader.svg',
        '仅在省略 progress 时可替换循环图形。',
        'Custom image for looping mode only. Omit progress to use it.',
      ],
      [
        'alt',
        'string',
        '自动 / Auto',
        '默认使用当前语言的加载说明。纯装饰图形可传空字符串。',
        'Localized loading label. Pass an empty string for decorative artwork.',
      ],
    ],
    keywords: '动画 品牌 加载 进度 百分比 字标 svg loading progress logo',
    native: 'svg / img',
  },
  {
    name: 'Waiting',
    kind: 'composite',
    wide: true,
    title: ['等待状态', 'Waiting'],
    summary: [
      '进度未知时，在页面中央循环播放品牌动画，可选完整 Logo。',
      'Center the looping symbol or full logo on the page while the wait time is unknown.',
    ],
    usage: [
      '组件默认预留 70dvh，组件站缩小了预览容器。需要显示具体百分比时，使用带 progress 的 Loader。',
      'The component reserves 70dvh. The catalog reduces the preview height. Use Loader with progress when you know the percentage.',
    ],
    props: [
      fullLogo,
      ['src', 'string', 'loader.svg', '自定义加载图形地址。', 'Alternative loading image.'],
    ],
    keywords: '等待 加载 页面 字标 loading pending page logo',
    styles: ['feedback'],
  },
  {
    name: 'Failed',
    kind: 'composite',
    wide: true,
    title: ['加载失败', 'Load failure'],
    summary: ['说明加载问题并提供重试入口。', 'Explain a loading problem and offer a retry action.'],
    usage: [
      '使用用户能理解的短句。重试、等待状态切换和网络请求由调用方负责。',
      'Keep the message clear. The caller handles retrying, loading state and network requests.',
    ],
    props: [
      ['message', 'string', null, '向用户显示的错误信息。', 'User-facing error message.'],
      ['retry', '() => void', null, '点击重试时调用。', 'Called when Retry is pressed.'],
    ],
    keywords: '异常 重试 失败 错误 error retry',
    styles: ['feedback'],
  },
]
