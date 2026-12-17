import type { Entry } from './schema.ts'
import { props as p } from './props.ts'
export const basic: Entry[] = [
  {
    name: 'Button',
    title: ['按钮', 'Button'],
    summary: [
      '触发一次操作，例如保存草稿或发布住宅。',
      'Run an action such as saving a draft or publishing a home.',
    ],
    usage: [
      '同一组操作只强调一个主按钮。表单内的普通操作显式设置 type="button"，防止误提交。',
      'Give one primary action visual emphasis. Set type="button" for actions that should leave a form unsubmitted.',
    ],
    props: [
      p.variant,
      p.size,
      p.full,
      p.danger,
      p.disabled,
      [
        'type',
        "'button' | 'submit' | 'reset'",
        'submit',
        '在表单内默认提交。',
        'Submits by default inside a form.',
      ],
      p.click,
      p.content,
    ],
    keywords: '按键 保存 确认 anniu action primary button',
    native: 'button',
  },
  {
    name: 'CopyButton',
    title: ['复制按钮', 'Copy button'],
    summary: ['把指定的文字复制到剪贴板。', 'Copy text to the clipboard.'],
    usage: [
      '用 label 说明要复制什么。成功后短暂显示「已复制」。浏览器不允许自动复制时，弹出可手动选择的文字。空内容自动禁用。',
      'Use label to describe what will be copied. The button briefly shows “Copied” on success. If clipboard access fails, a dialog lets the user copy manually. Empty text disables the button.',
    ],
    props: [
      ['text', 'string', null, '要复制的完整文字。', 'Exact text to copy.'],
      [
        'label',
        'string',
        '复制 / Copy',
        '按钮文字，也用于图标的无障碍名称。',
        'Button text and accessible name of the icon.',
      ],
      ['compact', 'boolean', 'false', '仅显示图标。', 'Show only the icon.'],
      p.variant,
      p.size,
      p.disabled,
      p.className,
    ],
    keywords: '粘贴 剪贴板 复制 clipboard copy',
  },
  {
    name: 'Icon',
    title: ['图标按钮', 'Icon button'],
    summary: [
      '在紧凑的工具栏中显示带名称和快捷键提示的动作。',
      'A compact toolbar action with a name and optional shortcut hint.',
    ],
    usage: [
      '用 label 说明动作，按下状态用 active 表达。keys 只显示提示，快捷键事件由使用方注册。',
      'Describe the action with label and indicate pressed state with active. Register your own key bindings for keys.',
    ],
    props: [
      p.icon,
      p.accessible,
      ['active', 'boolean', '—', '同步到 aria-pressed。', 'Maps to aria-pressed.'],
      ['keys', 'string', '—', '工具提示中的快捷键。', 'Shortcut text in the tooltip.'],
      ['size', 'number', '18', '图标像素尺寸。', 'Icon size in pixels.'],
      p.disabled,
      p.click,
      p.content,
    ],
    keywords: '工具栏 撤销 画笔 icon tool shortcut',
    native: 'button',
  },
  {
    name: 'LinkButton',
    title: ['链接按钮', 'Link button'],
    summary: [
      '以按钮样式呈现可复制地址、可在新标签页打开的链接。',
      'Style a real link as a button so users can copy its address or open a new tab.',
    ],
    usage: [
      'href 指向目标地址。跨站打开新标签页时设置 rel="noopener"。',
      'Set a destination with href. Add rel="noopener" when opening an external page in a new tab.',
    ],
    props: [
      ['href', 'string', '—', '跳转地址。', 'Link destination.'],
      ['target', 'string', '_self', '链接打开方式。', 'Target browsing context.'],
      p.variant,
      p.size,
      p.full,
      p.danger,
      p.content,
    ],
    keywords: '链接 跳转 anchor href route',
    native: 'a',
  },
  {
    name: 'Logo',
    title: ['品牌标识', 'Logo'],
    summary: ['使用 Eavilo 自有字标和图形标记。', 'Render the Eavilo wordmark or compact symbol.'],
    usage: [
      '窄屏可切换为图形。相邻文字已包含品牌名时，可将装饰性标记的 alt 设为空字符串。',
      'Switch to the symbol on narrow screens. Use an empty alt when nearby text already names the brand.',
    ],
    props: [
      ['mark', 'boolean', 'false', '仅使用图形标记。', 'Show the symbol only.'],
      [
        'collapseAt',
        'number',
        '—',
        '视口不超过此宽度时使用图形，单位为 px。',
        'Switch to the symbol at or below this viewport width in pixels.',
      ],
      ['alt', 'string', 'Eavilo', '替代文字。', 'Alternative text.'],
      ['width', 'number | string', '—', '图片显示宽度。', 'Rendered width.'],
    ],
    keywords: '品牌 标志 图形 mark wordmark',
    native: 'img',
  },
  {
    name: 'Language',
    title: ['语言切换', 'Language'],
    summary: [
      '点击语言按钮，在原位展开语言列表。选择简体中文或 English 后更新页面。',
      'Choose Simplified Chinese or English from a list that opens in place of its trigger.',
    ],
    usage: [
      '应用初始化时调用 initLocale()。按钮使用 Select 的 replace 模式，选择后调用 setLocale() 并保存本机偏好。按 Esc 取消。',
      'Call initLocale() before mounting. This uses Select in replace mode and stores the chosen locale through setLocale(). Escape cancels.',
    ],
    props: [
      [
        'compact',
        'boolean',
        'false',
        '使用图标按钮，适合狭窄的工具栏。',
        'Use an icon for narrow toolbars.',
      ],
    ],
    keywords: '语言 英文 中文 国际化 i18n locale en zh translate',
  },
]
