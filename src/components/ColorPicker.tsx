import { useId, useState } from 'react'
import { useLocale } from '../locale.js'
import { Fold } from './Fields.js'
import { ColorInput, Input, Slider } from './Primitives.js'

export interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
  disabled?: boolean
}

function hex(input: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(input.trim())
  return match && '#' + match[1].toLowerCase()
}

// In HSV, the largest RGB channel is the value. Keep it in byte units so
// changing hue and saturation leaves the brightness of a color intact.
function channels(color: string, previousHue: number) {
  const [r, g, b] = [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16))
  const level = Math.max(r, g, b)
  const chroma = level - Math.min(r, g, b)
  if (!chroma) return { hue: previousHue, saturation: 0, level }
  const sector =
    r === level ? (g - b) / chroma : g === level ? 2 + (b - r) / chroma : 4 + (r - g) / chroma
  return { hue: (60 * sector + 360) % 360, saturation: (100 * chroma) / level, level }
}

function rgb(hue: number, saturation: number, level: number) {
  const channel = (offset: number) => {
    const k = (offset + hue / 60) % 6
    const amount = Math.max(0, Math.min(k, 4 - k, 1))
    return Math.round(level * (1 - (saturation / 100) * amount))
      .toString(16)
      .padStart(2, '0')
  }
  return '#' + channel(5) + channel(3) + channel(1)
}

const spectrum = 'linear-gradient(90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)'
const hueNames = [
  ['红色', 'Red'],
  ['橙色', 'Orange'],
  ['黄色', 'Yellow'],
  ['黄绿色', 'Yellow-green'],
  ['绿色', 'Green'],
  ['青绿色', 'Spring green'],
  ['青色', 'Cyan'],
  ['天蓝色', 'Sky blue'],
  ['蓝色', 'Blue'],
  ['蓝紫色', 'Violet'],
  ['紫红色', 'Magenta'],
  ['玫红色', 'Rose'],
]

export function ColorPicker({ value, onChange, disabled }: ColorPickerProps) {
  const { t, zh } = useLocale()
  const hueId = useId()
  const color = hex(value) ?? '#000000'
  const [draft, setDraft] = useState<string | null>(null)
  // RGB loses the hue at zero saturation and maps both ends of the hue
  // slider to red. Remember the exact position while the parent echoes it.
  const [position, setPosition] = useState(() => ({ color, ...channels(color, 0) }))
  const { hue, saturation, level } = position
  if (position.color !== color) setPosition({ color, ...channels(color, hue) })

  function commit(next: string | null) {
    setDraft(null)
    if (next && next !== color && !disabled) onChange(next)
  }
  function adjust(h: number, s: number) {
    const brightness = level || (s > 0 ? 255 : 0)
    const next = rgb(h, s, brightness)
    setPosition({ color: next, hue: h, saturation: s, level: brightness })
    commit(next)
  }
  const hueName = hueNames[Math.round(hue / 30) % hueNames.length][zh ? 0 : 1]
  const saturationLabel = t('鲜艳度', 'Vividness')
  return (
    <fieldset className="color-picker" disabled={disabled} aria-label={t('彩光颜色', 'Light color')}>
      <div className="color-value">
        <label htmlFor={hueId}>{t('颜色', 'Color')}</label>
        <ColorInput
          value={color}
          aria-label={t('选择颜色', 'Choose color')}
          disabled={disabled}
          onChange={(e) => commit(e.currentTarget.value)}
        />
        <Slider
          id={hueId}
          aria-valuetext={hueName}
          background={spectrum}
          height={12}
          dir="ltr"
          max={360}
          value={Math.round(hue)}
          disabled={disabled}
          onChange={(e) => adjust(e.currentTarget.valueAsNumber, saturation)}
        />
      </div>
      <label>
        <span>
          {saturationLabel}
          <span className="numeric">{Math.round(saturation)}%</span>
        </span>
        <Slider
          aria-label={saturationLabel}
          aria-valuetext={Math.round(saturation) + '%'}
          background={
            'linear-gradient(90deg, ' +
            rgb(hue, 0, level || 255) +
            ', ' +
            rgb(hue, 100, level || 255) +
            ')'
          }
          height={12}
          dir="ltr"
          value={Math.round(saturation)}
          disabled={disabled}
          onChange={(e) => adjust(hue, e.currentTarget.valueAsNumber)}
        />
      </label>
      <Fold label={t('精细调色', 'Fine-tune color')}>
        <div className="color-precision">
          <span>
            {t('色相角度', 'Hue angle')}
            <span className="numeric">{Math.round(hue)}°</span>
          </span>
          <label>
            {t('颜色代码', 'Color code')}
            <Input
              type="text"
              className="numeric"
              value={draft ?? color.toUpperCase()}
              autoComplete="off"
              spellCheck={false}
              disabled={disabled}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setDraft(e.currentTarget.value)}
              onBlur={(e) => commit(hex(e.currentTarget.value))}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return
                if (e.key === 'Enter') {
                  e.preventDefault()
                  e.currentTarget.blur()
                }
                if (e.key === 'Escape') {
                  e.preventDefault()
                  e.stopPropagation()
                  setDraft(null)
                }
              }}
            />
          </label>
        </div>
      </Fold>
    </fieldset>
  )
}
