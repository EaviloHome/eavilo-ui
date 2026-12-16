import { useEffect, useId, useState, type ReactNode } from 'react'
import { Toggle } from './Actions.js'
import { ColorInput, Input } from './Primitives.js'
import { useLocale } from '../locale.js'
import { Check } from 'lucide-react'
import { usePresence } from './motion.js'
const palette = [
  '#e9e3d9',
  '#cfbda5',
  '#9e785b',
  '#654939',
  '#464446',
  '#919da2',
  '#52766e',
  '#b98d70',
  '#a96f50',
  '#aba88e',
  '#b6b1a8',
  '#d2b7a5',
]

export function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="prop-row">
      <span>{title}</span>
      {children}
    </div>
  )
}
export function Switch({
  label,
  on,
  change,
}: {
  label: string
  on: boolean
  change: (n: boolean) => void
}) {
  return (
    <Row title={label}>
      <Toggle label={label} checked={on} onChange={change} />
    </Row>
  )
}
export function Num({
  label,
  value,
  change,
  unit = 'mm',
  min = -500000,
  max = 500000,
  step = 10,
  disabled = false,
}: {
  label: string
  value: number
  change: (n: number) => void
  unit?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
}) {
  const factor = unit === 'mm' ? 1000 : 1
  const current = String(Math.round(value * factor * 100) / 100)
  const [text, set] = useState(current)
  useEffect(() => set(current), [current])
  return (
    <label className="numeric-field">
      <span>{label}</span>
      <span>
        <Input
          aria-label={label}
          type="number"
          inputMode="decimal"
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          value={text}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => set(e.target.value)}
          onBlur={(e) => {
            const n = e.target.valueAsNumber
            set(current)
            if (Number.isFinite(n) && text !== current) change(Math.max(min, Math.min(max, n)) / factor)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'Escape') {
              e.preventDefault()
              e.stopPropagation()
              set(current)
              e.currentTarget.value = current
              e.currentTarget.blur()
            }
          }}
        />
        <span>{unit}</span>
      </span>
    </label>
  )
}
export function TextField({
  label,
  value,
  placeholder,
  change,
}: {
  label: string
  value: string
  placeholder?: string
  change: (s: string) => void
}) {
  const [text, set] = useState(value)
  useEffect(() => set(value), [value])
  return (
    <label>
      {label}
      <Input
        value={text}
        maxLength={60}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
        onBlur={() => {
          if (text.trim() !== value) change(text.trim())
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') {
            set(value)
            e.stopPropagation()
          }
        }}
      />
    </label>
  )
}
export function Swatches({
  color,
  change,
  colors = palette,
}: {
  color: string
  change: (v: string) => void
  colors?: readonly string[]
}) {
  const { t } = useLocale()
  const [value, set] = useState(color)
  useEffect(() => set(color), [color])
  return (
    <div className="swatches">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={value === c}
          aria-label={t('颜色 ', 'Color ') + c}
          style={{ backgroundColor: c }}
          onClick={() => change(c)}
        >
          {value === c && <Check size={14} />}
        </button>
      ))}
      <label>
        <ColorInput
          aria-label={t('自选颜色', 'Custom color')}
          value={value}
          onChange={(e) => set(e.target.value)}
          onBlur={() => {
            if (value !== color) change(value)
          }}
        />
        <span>{value.toUpperCase()}</span>
      </label>
    </div>
  )
}
export function Fold({
  label,
  count,
  children,
  initial = false,
}: {
  label: string
  count?: number
  children: ReactNode
  initial?: boolean
}) {
  const [open, toggle] = useState(initial)
  const mounted = usePresence(open, 210)
  const id = useId()
  return (
    <section className="fold">
      <button
        type="button"
        className="fold-name"
        aria-controls={id}
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          <path
            d="M5.5 3.5 10 8l-4.5 4.5"
            strokeWidth="var(--icon-stroke, 1.3)"
            strokeLinecap="round"
            strokeLinejoin="round"
            stroke="currentColor"
            fill="none"
          />
        </svg>
        {label}
        {count !== undefined && <small className="numeric">{count}</small>}
      </button>
      <div id={id} className="fold-panel" hidden={!mounted} inert={!open}>
        {mounted && <div>{children}</div>}
      </div>
    </section>
  )
}
