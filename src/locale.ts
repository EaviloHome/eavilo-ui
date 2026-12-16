import { useSyncExternalStore } from 'react'

import { language, type Locale } from './languages.js'
export type { Locale } from './languages.js'

let current: Locale = 'zh'
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export const getLocale = () => current
const initial = (): Locale => 'zh'

/** Call once before mounting the app. Importing components alone never writes to the DOM. */
export function initLocale() {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  const fromUrl = url.searchParams.get('lang')
  let preferred = 'zh'
  try {
    preferred = localStorage.getItem('eavilo.lang') || preferred
  } catch {
    /* private storage */
  }
  setLocale(language(fromUrl || preferred).value)
  if (fromUrl) {
    url.searchParams.delete('lang')
    history.replaceState(history.state, '', url)
  }
}
export function setLocale(lang: Locale) {
  const changed = lang !== current
  current = lang
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language(lang).lang
    try {
      localStorage.setItem('eavilo.lang', lang)
    } catch {
      /* continue in memory */
    }
  }
  if (changed) listeners.forEach((fn) => fn())
}
export const zhNow = () => current === 'zh'
export const tr = (zh: string, en: string) => (zhNow() ? zh : en)
export const swapLocale = () => setLocale(zhNow() ? 'en' : 'zh')
export function useLocale() {
  const locale = useSyncExternalStore(subscribe, getLocale, initial)
  return { locale, zh: locale === 'zh', t: tr, toggle: swapLocale }
}
