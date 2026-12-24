import {
  useEffect,
  useRef,
  type ReactNode,
  type ButtonHTMLAttributes,
  type PointerEvent,
  type Ref,
} from 'react'
import { ChevronDown, Languages, type LucideIcon } from 'lucide-react'
import { setLocale, useLocale } from '../locale.js'
import { languages } from '../languages.js'
import { Select } from './Select.js'
import { Button } from './Primitives.js'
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
  if (!button.style.getPropertyValue('--switch-lens'))
    button.style.setProperty('--switch-lens', glassLens(button.ownerDocument, 18, 18))
}

function endSwitchPress(e: PointerEvent<HTMLButtonElement>) {
  if (e.isPrimary) delete e.currentTarget.dataset.held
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
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return (
    <button
      role="switch"
      type="button"
      disabled={disabled}
      aria-checked={checked}
      aria-label={label}
      className="switch"
      onPointerDown={(e) => {
        const button = e.currentTarget
        if (!e.isPrimary || e.button !== 0 || button.matches(':disabled')) return
        prepareSwitchLens(button)
        // A direct touch may never match :active. Keep the browser's implicit
        // capture so scrolling can still cancel the press without toggling.
        if (e.pointerType !== 'mouse') button.dataset.held = ''
      }}
      onPointerUp={endSwitchPress}
      onPointerCancel={endSwitchPress}
      onLostPointerCapture={endSwitchPress}
      onKeyDown={(e) => {
        if (e.key === ' ') prepareSwitchLens(e.currentTarget)
      }}
      onClick={(e) => {
        // The native button owns activation. Keep the lens up for the crossing
        // even when a tap starts and finishes within one frame.
        const button = e.currentTarget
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
