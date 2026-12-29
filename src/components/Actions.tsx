import type { ReactNode, ButtonHTMLAttributes, Ref } from 'react'
import { ChevronDown, Languages, type LucideIcon } from 'lucide-react'
import { setLocale, useLocale } from '../locale.js'
import { languages } from '../languages.js'
import { Select } from './Select.js'
import { Button } from './Primitives.js'
import { useSwitchDrag } from './useSwitchDrag.js'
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
  const { events, consumed, drag } = useSwitchDrag({
    checked,
    enabled: !disabled,
    onChange,
    parts: (button) => ({ track: button, thumb: button.firstElementChild! }),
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
      }}
      onClick={(e) => {
        if (e.detail && consumed.current) {
          e.preventDefault()
          e.stopPropagation()
          return
        }
        const button = e.currentTarget
        if (
          !e.isTrusted &&
          (!button.getClientRects().length || getComputedStyle(button).visibility !== 'visible')
        )
          return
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
