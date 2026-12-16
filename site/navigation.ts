import { useEffect, useState } from 'react'
import { components, groupNames } from './catalog'
import { examplePath, variants } from './catalog/variants'
import type { Group, Item } from './catalog/schema'
export type Page =
  | { page: 'index'; group?: Group }
  | { page: 'guide' | 'foundations' | 'missing' }
  | { page: 'component'; item: Item; variant: number }
export function readPage(hash: string): Page {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '')
  if (path === 'components/segment') return readPage('#/components/segments/text')
  if (!path || path === 'components') return { page: 'index' }
  if (path === 'guide' || path === 'foundations') return { page: path }
  const [kind, id] = path.split('/')
  const item = kind === 'components' ? components.find((i) => i.id === id) : undefined
  if (item) {
    if (path === 'components/' + item.id) return { page: 'component', item, variant: 0 }
    const index = variants(item).findIndex((_, i) => examplePath(item, i + 1) === '#/' + path)
    return index < 0 ? { page: 'missing' } : { page: 'component', item, variant: index + 1 }
  }
  const group = groupNames.find((i) => path === 'group/' + i)
  return group ? { page: 'index', group } : { page: 'missing' }
}
export const groupPath = (value?: Group) => (value ? '#/group/' + value : '#/components')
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
