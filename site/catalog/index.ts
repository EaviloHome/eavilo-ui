import { actions } from './actions.ts'
import { form } from './form.ts'
import { layout } from './layout.ts'
import { navigation } from './navigation.ts'
import { feedback } from './feedback.ts'
import { motion } from './motion.ts'
import { devices } from './devices.ts'
import { groups, slug, type ComponentName, type Group, type Item, type Kind } from './schema.ts'

const entries = { actions, form, layout, navigation, feedback, motion, devices }
export const groupNames = Object.keys(groups) as Group[]
export const components: Item[] = groupNames.flatMap((group) =>
  entries[group].map((entry) => ({ ...entry, group, id: slug(entry.name) })),
)
function sectionsFor(kind?: Kind) {
  return groupNames
    .map((group) => ({
      group,
      items: components.filter((item) => item.group === group && (!kind || item.kind === kind)),
    }))
    .filter(({ items }) => items.length > 0)
}

export const sections = sectionsFor()
function catalog(kind: Kind) {
  const sections = sectionsFor(kind)
  return { sections, items: sections.flatMap((section) => section.items) }
}
export const catalogs = { basic: catalog('basic'), composite: catalog('composite') }
export const catalogPath = (kind: Kind, group?: Group) => '#/' + kind + (group ? '/' + group : '')
export const componentPath = (item: Item) => '#/components/' + item.id

// Mix examples from different families in the unfiltered view.
const featured: ComponentName[] = [
  'Button',
  'Icon',
  'Segments',
  'Input',
  'Toggle',
  'Slider',
  'Select',
  'Checkbox',
  'CodeInput',
  'ChatComposer',
  'ColorPicker',
  'Thermostat',
  'DeviceRow',
  'Swatches',
  'PowerRow',
  'Language',
  'SceneButton',
]
const order = (item: Item) =>
  featured.includes(item.name) ? featured.indexOf(item.name) : featured.length
const overview = [...components].sort((a, b) => order(a) - order(b))
const normalize = (text: string) => text.toLowerCase().replace(/[\s._/-]/g, '')
const searchable = new Map(
  components.map((item) => [
    item.name,
    [
      item.name,
      item.title.join(' '),
      item.keywords || '',
      groups[item.group].join(' '),
      item.summary.join(' '),
      ...item.props.map((p) => p[0]),
    ].map(normalize),
  ]),
)
export function findItems(query: string, group?: Group, kind?: Kind) {
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean)
  const pool = (group ? components : overview).filter(
    (c) => (!group || group === c.group) && (!kind || c.kind === kind),
  )
  if (!words.length) return pool
  const rank = (item: Item) => {
    const fields = searchable.get(item.name)!
    return words.reduce((score, word) => {
      const idx = fields.findIndex((field) => field.includes(word))
      if (idx < 0) return Infinity
      return score + idx * 3 + (fields[idx] === word ? 0 : fields[idx].startsWith(word) ? 1 : 2)
    }, 0)
  }
  return pool
    .map((item) => ({ item, order: rank(item) }))
    .filter((i) => Number.isFinite(i.order))
    .sort((a, b) => a.order - b.order)
    .map((i) => i.item)
}
export function exampleStyles(item: Item, source: string) {
  const imported = source.match(/import\s*\{([^}]+)\}\s*from\s*['"]@eavilo\/ui['"]/)
  const names = imported?.[1].split(',').map((n) => n.trim()) || []
  const used = components.filter((c) => c === item || names.includes(c.name))
  return [...new Set(['base', ...used.flatMap((c) => c.styles ?? [])])]
}
