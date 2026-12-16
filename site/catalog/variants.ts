import { slug, type Item, type Pair } from './schema.ts'

type Alternative = { file: string; title: Pair; wide?: boolean; asset?: string }
const alternatives: Record<string, Alternative[]> = {
  Button: [
    { file: 'ButtonAppearance', title: ['类型与尺寸', 'Types and sizes'], wide: true },
    { file: 'ButtonState', title: ['禁用与加载', 'Disabled and busy'], wide: true },
  ],
  Icon: [{ file: 'IconTools', title: ['快捷键', 'Shortcuts'] }],
  Logo: [{ file: 'LogoMark', title: ['图形标记', 'Symbol'] }],
  Input: [{ file: 'InputPassword', title: ['密码可见性', 'Reveal password'] }],
  Language: [{ file: 'LanguageCompact', title: ['图标入口', 'Compact trigger'] }],
  Select: [{ file: 'SelectReplace', title: ['原位展开', 'In-place picker'] }],
  Num: [{ file: 'NumAngle', title: ['角度与边界', 'Angle limits'] }],
  Swatches: [{ file: 'SwatchesCustom', title: ['自定义色板', 'Custom palette'] }],
  Pop: [{ file: 'PopDialog', title: ['打开对话框', 'Open a dialog'] }],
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
  DeviceRow: [{ file: 'DeviceRowOffline', title: ['离线与长名称', 'Offline device'] }],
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
