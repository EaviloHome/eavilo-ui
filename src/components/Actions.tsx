import type { ReactNode, ButtonHTMLAttributes, Ref } from 'react'
import { Check, ChevronDown, Languages, type LucideIcon } from 'lucide-react'
import { setLocale, useLocale } from '../locale.js'
import { languages } from '../languages.js'
import { Select } from './Select.js'
import { Button } from './Primitives.js'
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
      <Glyph size={size} strokeWidth={1.65} absoluteStrokeWidth aria-hidden />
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
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      role="switch"
      type="button"
      disabled={disabled}
      aria-checked={checked}
      aria-label={label}
      className="switch"
      onClick={() => onChange(!checked)}
    >
      <span>{checked && <Check size={10} strokeWidth={3} />}</span>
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
