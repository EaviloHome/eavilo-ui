import { Check, Copy, X } from 'lucide-react'
import { Button, Icon, useLocale } from '@eavilo/ui'
import { useEffect, useState } from 'react'

export function useCopy() {
  const [state, set] = useState<'ok' | 'manual' | null>(null)
  useEffect(() => {
    if (!state) return
    const timer = setTimeout(() => set(null), state === 'ok' ? 2000 : 6000)
    return () => clearTimeout(timer)
  }, [state])
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      set('ok')
    } catch {
      set('manual')
    }
  }
  return { state, copy, clear: () => set(null) }
}
export function CopyCode({
  text,
  compact = false,
  title,
}: {
  text: string
  compact?: boolean
  title?: string
}) {
  const { t } = useLocale()
  const { state, copy, clear } = useCopy()
  const label = state === 'ok' ? t('已复制', 'Copied') : title || t('复制代码', 'Copy code')
  const Glyph = state === 'ok' ? Check : Copy
  return (
    <>
      {compact ? (
        <Icon size={15} icon={Glyph} className="small" label={label} onClick={() => copy(text)} />
      ) : (
        <Button type="button" variant="plain" size="small" onClick={() => copy(text)}>
          <Glyph size={14} />
          {label}
        </Button>
      )}
      <span className="visually-hidden" role="status">
        {state === 'ok' ? label : ''}
      </span>
      {state === 'manual' && (
        <div className="doc-manual" role="status">
          <label>
            {t('请选中并手动复制', 'Select and copy manually')}
            <textarea
              aria-label={t('待复制内容', 'Text to copy')}
              readOnly
              rows={3}
              value={text}
              onFocus={(e) => e.currentTarget.select()}
            />
          </label>
          <Icon icon={X} size={15} className="small" label={t('关闭', 'Close')} onClick={clear} />
        </div>
      )}
    </>
  )
}
// Present literal source as React text. No HTML parsing, code evaluation or remote highlighter.
const token =
  /(\/\/.*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:const|as|let|return|function|if|else|from|import|export|default|type|true|false|null|number|string|boolean|void|async|await)\b|\b[A-Z][\w]*\b|\b[\w]+(?==)|\b\d+(?:\.\d+)?\b)/g
function Highlight({ text }: { text: string }) {
  return text.split(token).map((part, i) => {
    if (i % 2 === 0) return part
    const kind = part.startsWith('//')
      ? 'comment'
      : /^['"]/.test(part)
        ? 'string'
        : /^[A-Z]/.test(part)
          ? 'tag'
          : /^\d/.test(part)
            ? 'number'
            : 'key'
    return (
      <span key={i} className={'code-' + kind}>
        {part}
      </span>
    )
  })
}
export function CodeBlock({
  text,
  language = 'TSX',
  label,
}: {
  text: string
  language?: string
  label?: string
}) {
  const { t } = useLocale()
  return (
    <div className="doc-snippet">
      <div className="doc-code-head">
        <span>{label || language}</span>
        <CopyCode text={text} />
      </div>
      <pre tabIndex={0} aria-label={t('示例源码', 'Example source')}>
        <code lang="en">{language === 'TSX' ? <Highlight text={text} /> : text}</code>
      </pre>
    </div>
  )
}
