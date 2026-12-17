import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { AtSign, CornerUpLeft, Quote, X } from 'lucide-react'
import { useLocale } from '../locale.js'
import { Icon } from './Actions.js'
import { anchorPopup } from './popup.js'
import { Scrollbar } from './Scrollbar.js'

export type ChatReference = { id: string; label: string; text?: string }

type Query = { start: number; end: number; term: string }

function Reference({
  item,
  open,
  remove,
  disabled,
}: {
  item: ChatReference
  open?: (item: ChatReference) => void
  remove: () => void
  disabled: boolean
}) {
  const { t } = useLocale()
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="chat-quote">
      <button
        type="button"
        className="chat-source"
        disabled={disabled}
        aria-expanded={open ? undefined : expanded}
        onClick={() => (open ? open(item) : setExpanded(!expanded))}
      >
        <Quote size={16} aria-hidden />
        <span>
          <strong>{item.label}</strong>
          {item.text && <span>{item.text}</span>}
        </span>
        {open && <CornerUpLeft size={14} aria-hidden />}
      </button>
      <Icon
        className="small"
        icon={X}
        size={15}
        label={t('移除引用 ', 'Remove reference ') + item.label}
        disabled={disabled}
        onClick={remove}
      />
    </div>
  )
}

export function useChatReferences({
  field,
  text,
  selected,
  options,
  onOpen,
  change,
  disabled,
}: {
  field: RefObject<HTMLTextAreaElement | null>
  text: string
  selected: readonly ChatReference[]
  options: readonly ChatReference[]
  onOpen?: (item: ChatReference) => void
  change: (text: string, selected: ChatReference[], caret?: number) => void
  disabled: boolean
}) {
  const { t } = useLocale()
  const id = useId()
  const menu = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState<Query | null>(null)
  const [cursor, setCursor] = useState(0)
  const term = query?.term.toLowerCase() ?? ''
  const available = options.filter((item) => !selected.some((s) => s.id === item.id))
  const matches = available.filter(
    (item) => item.label.toLowerCase().includes(term) || item.text?.toLowerCase().includes(term),
  )
  const index = Math.min(cursor, matches.length - 1)
  const active =
    query &&
    !disabled &&
    available.length > 0 &&
    text.slice(query.start, query.end) === (query.start === query.end ? '' : '@' + query.term)
  const visible = !!active
  const label = t('添加引用', 'Add reference')
  const close = () => setQuery(null)

  useLayoutEffect(() => {
    if (!visible) return
    const popup = menu.current!
    // Leave both the text and the toolbar visible while choosing a reference.
    const release = anchorPopup(field.current!.parentElement!, popup, 'below', close, 'start')
    return () => {
      release()
      if (popup.isConnected) popup.hidePopover?.()
    }
  }, [visible, field])
  useLayoutEffect(() => {
    const popup = menu.current
    const row = popup?.querySelector<HTMLElement>('[aria-selected=true]')
    if (!popup || !row) return
    const delta = row.offsetTop - popup.scrollTop
    if (delta < 8) popup.scrollTop = row.offsetTop - 8
    else if (delta + row.offsetHeight + 8 > popup.clientHeight)
      popup.scrollTop += delta + row.offsetHeight + 8 - popup.clientHeight
  }, [visible, index, term])

  function search(input: HTMLTextAreaElement) {
    if (!options.length) return
    const end = input.selectionStart
    // Match an @ at the caret, but leave email addresses alone.
    const match = input.value.slice(0, end).match(/(?:^|[^\w@.])@([^\s@]*)$/u)
    setQuery(match ? { start: end - match[1].length - 1, end, term: match[1] } : null)
    setCursor(0)
  }
  function choose(item: ChatReference) {
    if (!query) return
    close()
    change(text.slice(0, query.start) + text.slice(query.end), [...selected, item], query.start)
  }
  function remove(item: ChatReference) {
    close()
    change(
      text,
      selected.filter((s) => s.id !== item.id),
    )
  }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const { key } = event
    if (key === 'Escape' && (visible || selected.length)) {
      if (visible) close()
      else remove(selected[selected.length - 1])
    } else if (visible && matches.length && (key === 'ArrowDown' || key === 'ArrowUp')) {
      setCursor((index + (key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
    } else if (visible && matches.length && (key === 'Enter' || key === 'Tab') && !event.shiftKey) {
      choose(matches[index])
    } else {
      if (visible && key === 'Enter' && !event.shiftKey) close()
      else return false
    }
    event.preventDefault()
    event.stopPropagation()
    return true
  }

  return {
    search,
    keyDown,
    close,
    fieldProps: {
      'aria-autocomplete': options.length ? ('list' as const) : undefined,
      'aria-controls': visible ? id : undefined,
      'aria-activedescendant': visible && index >= 0 ? id + '-' + index : undefined,
      onBlur: close,
      onSelect: () => {
        const input = field.current
        if (query && input && (input.selectionStart !== query.end || input.selectionEnd !== query.end))
          close()
      },
    },
    trigger: options.length > 0 && (
      <Icon
        label={label}
        icon={AtSign}
        aria-haspopup="listbox"
        aria-expanded={visible}
        aria-controls={visible ? id : undefined}
        disabled={disabled || !available.length}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          field.current!.focus()
          if (visible) return close()
          const end = field.current!.selectionStart
          setQuery({ start: end, end, term: '' })
          setCursor(0)
        }}
      />
    ),
    tray: selected.length > 0 && (
      <div className="chat-quotes">
        {selected.map((item) => (
          <Reference
            key={item.id}
            item={item}
            open={onOpen}
            disabled={disabled}
            remove={() => remove(item)}
          />
        ))}
      </div>
    ),
    popup: visible && (
      <div
        id={id}
        ref={menu}
        role="listbox"
        aria-label={label}
        popover="manual"
        className="chat-suggestions select-popup surface"
        data-placement="below"
        data-visible=""
        onMouseDown={(e) => e.preventDefault()}
      >
        {matches.map((item, i) => (
          <div
            key={item.id}
            id={id + '-' + i}
            role="option"
            aria-selected={index === i}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') setCursor(i)
            }}
            onClick={() => choose(item)}
          >
            <Quote size={16} aria-hidden />
            <span>
              <strong>{item.label}</strong>
              {item.text && <span>{item.text}</span>}
            </span>
          </div>
        ))}
        {!matches.length && (
          <div role="option" aria-disabled="true">
            {t('没有匹配的引用', 'No matching references')}
          </div>
        )}
        <Scrollbar />
      </div>
    ),
  }
}
