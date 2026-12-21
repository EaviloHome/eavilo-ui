const groupLabels = {
  actions: ['常用操作', 'Actions'],
  form: ['表单输入', 'Forms'],
  layout: ['布局容器', 'Layout'],
  navigation: ['导航菜单', 'Navigation'],
  feedback: ['反馈提示', 'Feedback'],
  motion: ['动效', 'Motion'],
  devices: ['智能家居', 'Smart home'],
} as const

export type Group = keyof typeof groupLabels
export const groups: Record<Group, Pair> = groupLabels
export type Pair = readonly [zh: string, en: string]
// A null default marks required props. A dash means optional with no explicit default.
export type Prop = readonly [name: string, type: string, initial: string | null, zh: string, en: string]
export const kinds = ['basic', 'composite'] as const
export type Kind = (typeof kinds)[number]
export const kindLabels: Record<Kind, Pair> = {
  basic: ['基础组件', 'Basic components'],
  composite: ['复合组件', 'Composite components'],
}
export type ComponentName = Extract<keyof typeof import('../../src/index.js'), Capitalize<string>>
export interface Entry {
  name: ComponentName
  kind: Kind
  wide?: boolean
  title: Pair
  summary: Pair
  usage: Pair
  props: readonly Prop[]
  keywords?: string
  native?: string
  styles?: readonly string[]
}

export type Item = Entry & { id: string; group: Group }
export const slug = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
