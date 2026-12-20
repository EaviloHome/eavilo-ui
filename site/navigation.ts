import { useEffect, useState } from 'react'
import { catalogs, catalogPath, components, groupNames } from './catalog'
import { examplePath, variants } from './catalog/variants'
import { kinds, type Kind, type Group, type Item } from './catalog/schema'
export type Page =
  | { page: 'index'; kind: Kind; group?: Group }
  | { page: 'guide' | 'foundations' | 'missing' }
  | { page: 'component'; item: Item; variant: number }
export function readPage(hash: string): Page {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '')
  if (!path || path === 'components') return { page: 'index', kind: 'basic' }
  for (const kind of kinds) {
    if ('#/' + path === catalogPath(kind)) return { page: 'index', kind }
    const section = catalogs[kind].sections.find(({ group }) => '#/' + path === catalogPath(kind, group))
    if (section) return { page: 'index', kind, group: section.group }
  }
  if (path === 'guide' || path === 'foundations') return { page: path }
  const [kind, id] = path.split('/')
  const item = kind === 'components' ? components.find((i) => i.id === id) : undefined
  if (item) {
    if (path === 'components/' + item.id) return { page: 'component', item, variant: 0 }
    const index = variants(item).findIndex((_, i) => examplePath(item, i + 1) === '#/' + path)
    return index < 0 ? { page: 'missing' } : { page: 'component', item, variant: index + 1 }
  }
  const group = path === 'group/basic' ? 'actions' : groupNames.find((i) => path === 'group/' + i)
  const first = group && components.find((item) => item.group === group)
  return first ? { page: 'index', kind: first.kind, group } : { page: 'missing' }
}

export function pageKind(view: Page) {
  if (view.page === 'component') return view.item.kind
  if (view.page === 'index') return view.kind
}
export function useHash() {
  const [hash, set] = useState(location.hash)
  useEffect(() => {
    const update = () => set(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  // Update in the click event. A delayed hashchange must not steal focus from a new action.
  function go(next: string) {
    location.hash = next
    set(location.hash)
  }
  return [hash, go] as const
}
