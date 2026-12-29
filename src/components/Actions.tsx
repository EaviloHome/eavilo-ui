import { useEffect, useRef, type ReactNode, type ButtonHTMLAttributes, type Ref } from 'react'
import { ChevronDown, Languages, type LucideIcon } from 'lucide-react'
import { setLocale, useLocale } from '../locale.js'
import { languages } from '../languages.js'
import { Select } from './Select.js'
import { Button } from './Primitives.js'
import { useSwitchDrag } from './useSwitchDrag.js'
import { glassLens } from './sliderLens.js'
export type IconProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon
  label: string
  keys?: string
  active?: boolean
  size?: number
  ref?: Ref<HTMLButtonElement>
}
export function Icon({
  icon: Glyph,
  label,
  keys,
  active,
  className = '',
  size = 18,
  children,
  ...props
}: IconProps) {
  return (
    <button
      type="button"
      aria-label={label}
      data-tip={label}
      data-keyhint={keys}
      aria-pressed={active}
      className={'icon ' + className}
      {...props}
    >
      <Glyph size={size} aria-hidden />
      {children}
    </button>
  )
}
export function Language({ compact = false }: { compact?: boolean }) {
  const { locale, t } = useLocale()
  return (
    <Select
      className={compact ? 'language-trigger mist' : 'language-trigger'}
      label={t('语言', 'Language')}
      options={languages}
      value={locale}
      onValueChange={setLocale}
      placement="replace"
      icon={Languages}
      compact={compact}
    />
  )
}

function prepareSwitchLens(button: HTMLButtonElement) {
  if (button.style.getPropertyValue('--switch-lens')) return
  const thumb = button.firstElementChild as HTMLElement
  const { offsetWidth: width, offsetHeight: height } = thumb
  if (!width || !height) return
  button.style.setProperty('--switch-lens', glassLens(button.ownerDocument, width, height))
}

export function Toggle({
  label,
  checked,
  onChange,
  disabled = false,
  'aria-describedby': describedBy,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
  'aria-describedby'?: string
}) {
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const { events, consumed, drag } = useSwitchDrag({
    checked,
    enabled: !disabled,
    onChange,
    parts: (button) => ({ track: button, thumb: button.firstElementChild! }),
    hold(button) {
      window.clearTimeout(timer.current)
      delete button.dataset.pressing
      prepareSwitchLens(button)
      button.dataset.held = ''
    },
    release(button) {
      delete button.dataset.held
    },
  })
  return (
    <button
      role="switch"
      type="button"
      disabled={disabled}
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      className="switch"
      {...events}
      onContextMenu={(e) => {
        if (drag.current) e.preventDefault()
      }}
      onKeyDown={(e) => {
        if (drag.current && (e.key === ' ' || e.key === 'Enter')) e.preventDefault()
        else if (e.key === ' ') prepareSwitchLens(e.currentTarget)
      }}
      onClick={(e) => {
        if (e.detail && consumed.current) {
          e.preventDefault()
          e.stopPropagation()
          return
        }
        const button = e.currentTarget
        // A scripted click can reach a hidden switch even after its lens is cached.
        if (
          !e.isTrusted &&
          (!button.getClientRects().length || getComputedStyle(button).visibility !== 'visible')
        )
          return
        // The native button owns activation. Keep the lens up for the crossing
        // even when a tap starts and finishes within one frame.
        prepareSwitchLens(button)
        window.clearTimeout(timer.current)
        button.dataset.pressing = ''
        timer.current = window.setTimeout(() => delete button.dataset.pressing, 220)
        onChange(!checked)
      }}
    >
      <span aria-hidden />
    </button>
  )
}

export function MenuButton({
  icon: Glyph,
  label,
  expanded,
  extra,
}: {
  icon?: LucideIcon
  label: string
  expanded: boolean
  extra?: ReactNode
}) {
  return (
    <Button type="button" variant="plain" aria-expanded={expanded}>
      {Glyph && <Glyph size={17} />}
      <span className="ellipsis" title={label}>
        {label}
      </span>
      {extra}
      <ChevronDown size={14} />
    </Button>
  )
}
