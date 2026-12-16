import type { ComponentType } from 'react'
import type { Item } from './catalog/schema'
import { variants } from './catalog/variants'
// The standalone build supplies embedded sample images. Normal previews use public files.
declare const __CATALOG_IMAGES__: Record<string, string> | undefined
const images = typeof __CATALOG_IMAGES__ === 'undefined' ? {} : __CATALOG_IMAGES__
const live = import.meta.glob<ComponentType<{ image?: string }>>(
  ['./examples/*.tsx', './variants/*.tsx'],
  {
    eager: true,
    import: 'default',
  },
)
const raw = import.meta.glob<string>(['./examples/*.tsx', './variants/*.tsx'], {
  eager: true,
  query: '?raw',
  import: 'default',
})

export function example(item: Item, variant = 0) {
  const alternate = variants(item)[variant - 1]
  const path = alternate ? './variants/' + alternate.file + '.tsx' : './examples/' + item.name + '.tsx'
  if (!live[path] || !raw[path]) throw new Error('Missing example for ' + item.name)
  const image = alternate?.asset ? (images[alternate.asset] ?? './' + alternate.asset) : undefined
  return { Component: live[path], source: raw[path].trim(), alternate, image }
}
