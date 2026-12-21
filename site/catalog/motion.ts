import type { Entry } from './schema.ts'
import { props as p } from './props.ts'

export const motion: Entry[] = [
  {
    name: 'LiquidSplit',
    kind: 'basic',
    title: ['水滴分合', 'Liquid split'],
    summary: [
      '辅助按钮像水滴一样从主按钮边缘分离出来。点击「分屏」试试，再点「交换视图」调换左右顺序。',
      'A second button splits off the main button like a droplet. Select Split view, then Swap panes to switch the left and right views.',
    ],
    usage: [
      '把一个图标按钮放进 LiquidSplit，排列在主按钮右侧。在分段选择中，只有当前选项使用高亮底色，辅助按钮使用深色底。保持组件挂载，用 visible 控制显示。收起后仍保留按钮的位置。快速切换时动效可以中途反向，开启减少动态效果后只淡入淡出。',
      'Place LiquidSplit to the right of the main button and pass one icon button as its child. In a segmented control, only the selected option is highlighted. The action keeps a dark background. Keep it mounted and toggle visible to reserve its space. You can reverse the motion at any point. With reduced motion, the button simply fades in and out.',
    ],
    props: [
      [
        'visible',
        'boolean',
        null,
        '是否显示图标按钮。开始收起时立即停止响应操作。',
        'Show the icon button. It stops accepting input as soon as it starts to merge.',
      ],
      [
        'anchor',
        'RefObject<HTMLElement | null>',
        null,
        '指向主按钮的引用，用来确定水滴的起点和返回位置。',
        'Ref to the main button where the droplet starts and returns.',
      ],
      [
        'children',
        'ReactElement',
        null,
        '一个带无障碍名称的图标按钮。',
        'One icon button with an accessible name.',
      ],
      p.className,
    ],
    keywords: '分屏 交换视图 液态 水滴 分离 融合 弹性 动画 droplet merge morph elastic animation',
  },
]
