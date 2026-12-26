import { slug, type Item, type Pair } from './schema.ts'

type Alternative = { file: string; title: Pair; wide?: boolean; asset?: string }
const alternatives: Record<string, Alternative[]> = {
  Button: [
    { file: 'ButtonAppearance', title: ['类型与尺寸', 'Types and sizes'], wide: true },
    { file: 'ButtonState', title: ['禁用与加载', 'Disabled and busy'], wide: true },
  ],
  Icon: [{ file: 'IconTools', title: ['快捷键', 'Shortcuts'] }],
  Segments: [{ file: 'SegmentsText', title: ['纯文字', 'Text only'] }],
  Slider: [
    { file: 'SliderGlass', title: ['透明滑块', 'Glass thumb'] },
    { file: 'SliderBackground', title: ['背景与高度', 'Background and height'] },
    { file: 'SliderDirection', title: ['从右向左', 'Right to left'] },
  ],
  SplitSlider: [{ file: 'SplitSliderOutward', title: ['窗帘开度', 'Curtain opening'], wide: true }],
  Logo: [{ file: 'LogoMark', title: ['图形标记', 'Symbol'] }],
  ChatComposer: [
    { file: 'ChatComposerUpload', title: ['引用与上传重试', 'Quote and retry upload'] },
    { file: 'ChatComposerCustom', title: ['自定义单行输入', 'Custom single-line input'] },
  ],
  Input: [{ file: 'InputPassword', title: ['密码可见性', 'Reveal password'] }],
  CodeInput: [{ file: 'CodeInputNumeric', title: ['四位数字', 'Four digits'] }],
  Language: [{ file: 'LanguageCompact', title: ['图标入口', 'Compact trigger'] }],
  Select: [{ file: 'SelectReplace', title: ['原位展开', 'In-place picker'] }],
  Num: [{ file: 'NumAngle', title: ['角度与边界', 'Angle limits'] }],
  Swatches: [{ file: 'SwatchesCustom', title: ['自定义色板', 'Custom palette'] }],
  Scrollbar: [{ file: 'ScrollbarHorizontal', title: ['横向滚动', 'Horizontal scrolling'], wide: true }],
  Pop: [
    { file: 'PopReplace', title: ['原位展开', 'In-place menu'] },
    { file: 'PopDialog', title: ['打开对话框', 'Open a dialog'] },
  ],
  Dialog: [{ file: 'DialogConfirm', title: ['在对话框内确认', 'Confirm inside a dialog'] }],
  Toast: [{ file: 'ToastError', title: ['错误与重试', 'Retry a failure'] }],
  DevicePin: [
    {
      file: 'DevicePinHome',
      title: ['住宅中的标记', 'In a home'],
      wide: true,
      asset: 'examples/grove.webp',
    },
  ],
  DeviceBadge: [
    { file: 'DeviceBadgeSize', title: ['缩放细节', 'Zoom levels'] },
    { file: 'DeviceBadgePlan', title: ['平面图中的标记', 'On a floor plan'], wide: true },
  ],
  DeviceRow: [
    { file: 'DeviceRowOffline', title: ['离线与长名称', 'Offline device'] },
    { file: 'DeviceRowInspect', title: ['仅查看详情', 'Details only'] },
  ],
  Thermostat: [{ file: 'ThermostatStep', title: ['步长与限值', 'Step and limits'] }],
  DeviceGroup: [{ file: 'ClimateGroup', title: ['空调面板', 'Climate control'] }],
}
export function variants(item: Item): Alternative[] {
  return alternatives[item.name] || []
}
export function examplePath(item: Item, variant: number) {
  const alternate = variants(item)[variant - 1]
  const base = '#/components/' + item.id
  if (!alternate) return base
  const key = slug(alternate.file)
  return base + '/' + (key.startsWith(item.id + '-') ? key.slice(item.id.length + 1) : key)
}
