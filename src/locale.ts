import { useSyncExternalStore } from 'react'

export type Locale = 'zh' | 'en'

let current: Locale = 'zh'
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
const useDefault = () => true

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
  setLocale((fromUrl || preferred) === 'en' ? 'en' : 'zh')
  if (fromUrl) {
    url.searchParams.delete('lang')
    history.replaceState(history.state, '', url)
  }
}
export function setLocale(lang: Locale) {
  const changed = lang !== current
  current = lang
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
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
  const zh = useSyncExternalStore(subscribe, zhNow, useDefault)
  return { zh, t: tr, toggle: swapLocale }
}
