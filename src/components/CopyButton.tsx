import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useLocale } from '../locale.js'
import { Icon } from './Actions.js'
import { Dialog } from './Overlays.js'
import { Button, Textarea, type ButtonStyle } from './Primitives.js'

export type CopyButtonProps = Pick<ButtonStyle, 'variant' | 'size' | 'className'> & {
  text: string
  label?: string
  compact?: boolean
  disabled?: boolean
}

/** Copy only on activation. Keep a manual selection available on insecure origins and on denial. */
export function CopyButton({
  text,
  label,
  compact = false,
  disabled,
  variant,
  size,
  className,
}: CopyButtonProps) {
  const { t } = useLocale()
  const action = label || t('复制', 'Copy')
  const copied = t('已复制', 'Copied')
  const [result, setResult] = useState<{ text: string; ok: boolean }>()
  const attempt = useRef(0)
  useEffect(() => {
    setResult(undefined)
    return () => {
      attempt.current++
    }
  }, [text])
  useEffect(() => {
    if (!result?.ok) return
    const timer = window.setTimeout(() => setResult(undefined), 2000)
    return () => window.clearTimeout(timer)
  }, [result])
  async function copy() {
    const current = ++attempt.current
    try {
      await navigator.clipboard.writeText(text)
      if (current === attempt.current) setResult({ text, ok: true })
    } catch {
      if (current === attempt.current) setResult({ text, ok: false })
    }
  }
  const outcome = result?.text === text ? result : undefined
  const Glyph = outcome?.ok ? Check : Copy
  const name = outcome?.ok ? copied : action
  const props = { disabled: disabled || !text, onClick: copy }
  return (
    <>
      {compact ? (
        <Icon
          {...props}
          label={name}
          icon={Glyph}
          size={size === 'small' ? 15 : 18}
          className={[className, size === 'small' && 'small'].filter(Boolean).join(' ')}
        />
      ) : (
        <Button type="button" {...props} size={size} variant={variant} className={className}>
          <Glyph size={size === 'small' ? 14 : 16} aria-hidden />
          <span className="copy-label">
            <span aria-hidden={!!outcome?.ok}>{action}</span>
            <span aria-hidden={!outcome?.ok}>{copied}</span>
          </span>
        </Button>
      )}
      <span className="visually-hidden" role="status">
        {outcome?.ok ? copied : ''}
      </span>
      {outcome && !outcome.ok && (
        <Dialog
          className="copy-manual"
          title={t('请手动复制', 'Copy manually')}
          onClose={() => setResult(undefined)}
        >
          <label>
            {t(
              '浏览器无法自动复制，请选中下方内容并复制。',
              'Automatic copying is unavailable. Select and copy the text below.',
            )}
            <Textarea
              data-autofocus
              readOnly
              rows={text.length > 40 ? 5 : 2}
              value={text}
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
        </Dialog>
      )}
    </>
  )
}
