import { CopyButton, useLocale } from '@eavilo/ui'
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
  return (
    <CopyButton
      text={text}
      label={title || t('复制代码', 'Copy code')}
      compact={compact}
      variant="plain"
      size="small"
    />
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
