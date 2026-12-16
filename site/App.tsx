import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { Button, Dialog, Icon, Input, Language, Logo, useLocale } from '@eavilo/ui'
import { ChevronDown, LayoutGrid, Menu, Search, X } from 'lucide-react'
import { version } from '../package.json'
import { releaseUrl } from './catalog/guide'
import { components, componentPath, findItems, sections } from './catalog'
import { groups, type Group, type Item } from './catalog/schema'
import { groupPath, readPage, useHash, type Page } from './navigation'
import { Gallery } from './pages/Gallery'
import { Detail } from './pages/Detail'
import { Guide } from './pages/Guide'
import { Foundations } from './pages/Foundations'

function Section({ group, items, active }: { group: Group; items: Item[]; active?: string }) {
  const { t } = useLocale()
  const [open, expand] = useState(true)
  const id = useId()
  const current = items.some((i) => i.id === active)
  useEffect(() => {
    if (current) expand(true)
  }, [current, active])
  return (
    <div className="nav-section">
      <button type="button" aria-controls={id} aria-expanded={open} onClick={() => expand(!open)}>
        {t(...groups[group])}
        <ChevronDown size={14} />
      </button>
      <div id={id} hidden={!open}>
        {items.map((item) => (
          <a
            key={item.id}
            href={componentPath(item)}
            aria-current={active === item.id ? 'page' : undefined}
          >
            <span>{t(...item.title)}</span>
            {t(...item.title) !== item.name && <small lang="en">{item.name}</small>}
          </a>
        ))}
      </div>
    </div>
  )
}
function Sidebar({ view }: { view: Page }) {
  const { t } = useLocale()
  const active = view.page === 'component' ? view.item.id : undefined
  const nav = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const pane = nav.current
    const current = pane?.querySelector<HTMLElement>('[aria-current=page]')
    if (!pane || !current) return
    const box = current.getBoundingClientRect(),
      bounds = pane.getBoundingClientRect()
    if (box.top < bounds.top + 12 || box.bottom > bounds.bottom - 12)
      pane.scrollTop += box.top - bounds.top - bounds.height / 2
  }, [active, view.page])
  return (
    <nav ref={nav} aria-label={t('组件目录', 'Component directory')} className="doc-nav">
      <a
        className="nav-overview"
        aria-current={view.page === 'index' ? 'page' : undefined}
        href={groupPath()}
      >
        <LayoutGrid size={16} />
        {t('组件总览', 'Overview')} <small className="numeric">{components.length}</small>
      </a>
      {sections.map((s) => (
        <Section key={s.group} {...s} active={active} />
      ))}
    </nav>
  )
}
const apple = /Mac|iPhone|iPad/.test(navigator.platform)
const scrollPositions = new Map<string, number>()
export function App() {
  const { t, zh } = useLocale()
  const [hash, go] = useHash()
  const route = readPage(hash)
  const search = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(''),
    [mobileSearch, setMobileSearch] = useState(false)
  const [menu, openMenu] = useState(false)
  const [list, setList] = useState(() => {
    try {
      return localStorage.getItem('ui.catalog.view') === 'list'
    } catch {
      return false
    }
  })
  const matching = !!query.trim()
  const view: Page = matching ? { page: 'index' } : route
  const active = view.page === 'index' ? view.group : undefined
  const items = findItems(query, active)
  const main = useRef<HTMLElement>(null)
  const previous = useRef<HTMLElement | null>(null)
  const lastHash = useRef(hash)
  const title =
    view.page === 'component'
      ? t(...view.item.title)
      : view.page === 'foundations'
        ? t('设计基础', 'Foundations')
        : view.page === 'guide'
          ? t('快速开始', 'Quick start')
          : view.page === 'missing'
            ? t('页面不存在', 'Page not found')
            : matching
              ? t('搜索结果', 'Search results')
              : active
                ? t(...groups[active])
                : t('组件总览', 'Component overview')
  const startSearch = () => {
    if (document.activeElement !== search.current)
      previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setMobileSearch(true)
    requestAnimationFrame(() => {
      search.current?.focus()
      search.current?.select()
    })
  }
  function clearSearch() {
    setQuery('')
    setMobileSearch(false)
    search.current?.blur()
  }
  function navigate() {
    clearSearch()
    openMenu(false)
  }
  function keySearch(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape') {
      e.preventDefault()
      clearSearch()
      previous.current?.focus({ preventScroll: true })
    }
    if (e.key === 'Enter' && items.length && matching) {
      e.preventDefault()
      const dest = componentPath(items[0])
      navigate()
      if (location.hash === dest) main.current?.focus({ preventScroll: true })
      else go(dest)
    }
  }
  function follow(e: MouseEvent) {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      e.button !== 0 ||
      !(e.target instanceof Element)
    )
      return
    const link = e.target.closest<HTMLAnchorElement>('a[href^="#/"]')
    if (!link || link.hasAttribute('download') || link.target) return
    e.preventDefault()
    if (!matching && route.page === 'index') scrollPositions.set(hash, window.scrollY)
    navigate()
    if (link.hash === location.hash) {
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    } else go(link.hash)
  }
  useLayoutEffect(() => {
    if (lastHash.current === hash) return
    const previousPage = readPage(lastHash.current)
    const nextPage = readPage(hash)
    lastHash.current = hash
    setQuery('')
    setMobileSearch(false)
    openMenu(false)
    if (
      previousPage.page === 'component' &&
      nextPage.page === 'component' &&
      previousPage.item.id === nextPage.item.id
    )
      return
    window.scrollTo(0, nextPage.page === 'index' ? (scrollPositions.get(hash) ?? 0) : 0)
    main.current?.focus({ preventScroll: true })
  }, [hash])
  useEffect(() => {
    document.title = title + ' · Eavilo UI'
  }, [title])
  useEffect(() => {
    history.scrollRestoration = 'manual'
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing || document.querySelector('dialog[open]')) return
      const typing =
        e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable]')
      if (
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') ||
        (!typing && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey)
      ) {
        e.preventDefault()
        startSearch()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  function layout(value: boolean) {
    setList(value)
    try {
      localStorage.setItem('ui.catalog.view', value ? 'list' : 'grid')
    } catch {
      /* temporary preference */
    }
  }
  const section = view.page === 'guide' || view.page === 'foundations' ? view.page : 'components'
  const pages = [
    ['components', t('组件', 'Components')],
    ['foundations', t('设计基础', 'Foundations')],
    ['guide', t('快速开始', 'Quick start')],
  ] as const
  return (
    <div className="doc-app" onClick={follow}>
      <a
        className="doc-skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault()
          main.current?.focus()
        }}
      >
        {t('跳至内容', 'Skip to content')}
      </a>
      <header data-glass="panel" className={'doc-header' + (mobileSearch ? ' searching' : '')}>
        <div className="doc-top">
          <Icon
            className="mobile-menu"
            icon={Menu}
            label={t('打开目录', 'Open navigation')}
            onClick={() => openMenu(true)}
            aria-expanded={menu}
          />
          <a href="#/components" className="doc-brand" aria-label="Eavilo UI">
            <Logo width={99} />
            <span>UI</span>
          </a>
          <a
            className="doc-version"
            href={releaseUrl(version)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('查看 GitHub 发布版本 ', 'View GitHub release ') + 'v' + version}
          >
            v{version}
          </a>
          <nav className="top-pages" aria-label={t('主导航', 'Main navigation')}>
            {pages.map(([key, text]) => (
              <a href={'#/' + key} key={key} aria-current={section === key ? 'page' : undefined}>
                {text}
              </a>
            ))}
          </nav>
          <div className="doc-right">
            <Icon
              icon={Search}
              className="mobile-search"
              label={t('搜索组件', 'Search components')}
              onClick={startSearch}
            />
            <div className="doc-search" role="search">
              <Search size={16} aria-hidden />
              <Input
                ref={search}
                type="search"
                autoComplete="off"
                spellCheck={false}
                placeholder={t('搜索组件', 'Search components')}
                aria-label={t('搜索组件', 'Search components')}
                value={query}
                onKeyDown={keySearch}
                onChange={(e) => {
                  setQuery(e.currentTarget.value)
                  window.scrollTo(0, 0)
                }}
              />
              {query ? (
                <Icon
                  className="small"
                  label={t('清空搜索', 'Clear search')}
                  icon={X}
                  size={15}
                  onClick={() => {
                    setQuery('')
                    search.current?.focus()
                  }}
                />
              ) : (
                <kbd aria-hidden>{apple ? '⌘ K' : 'Ctrl K'}</kbd>
              )}
            </div>
            <Button type="button" className="mobile-cancel" variant="plain" onClick={clearSearch}>
              {t('取消', 'Cancel')}
            </Button>
            <div className="doc-locale">
              <Language />
            </div>
          </div>
        </div>
      </header>
      <div className="doc-body">
        <aside className="doc-rail" data-glass="panel">
          <Sidebar view={view} />
        </aside>
        {menu && (
          <Dialog
            className="mobile-directory"
            title={t('目录', 'Navigation')}
            onClose={() => openMenu(false)}
          >
            <div className="mobile-pages">
              {pages.map(([key, text]) => (
                <a href={'#/' + key} key={key} aria-current={section === key ? 'page' : undefined}>
                  {text}
                </a>
              ))}
            </div>
            <Sidebar view={view} />
          </Dialog>
        )}
        <main ref={main} id="content" className="doc-main" tabIndex={-1}>
          {view.page === 'index' ? (
            <Gallery
              {...{ title, items, query, list, layout, active }}
              clear={() => {
                setQuery('')
                search.current?.focus()
              }}
            />
          ) : view.page === 'component' ? (
            <Detail key={view.item.id} item={view.item} variant={view.variant} />
          ) : view.page === 'guide' ? (
            <Guide />
          ) : view.page === 'foundations' ? (
            <Foundations />
          ) : (
            <div className="doc-missing">
              <h1>{title}</h1>
              <a href={groupPath()}>{zh ? '返回组件总览' : 'Back to all components'}</a>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
