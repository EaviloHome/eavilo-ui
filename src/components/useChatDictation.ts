import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { useLocale } from '../locale.js'
import { browserDictation, type ChatDictation } from './dictation.js'

type Session = { engine?: ReturnType<ChatDictation> }

// Preview confirmed phrases without changing the draft. Escape can then discard the
// whole session, including any selection that would be replaced on confirmation.
export function useChatDictation(
  field: RefObject<HTMLTextAreaElement | null>,
  driver: boolean | ChatDictation,
  text: string,
  maxLength: number | undefined,
  commit: (next: string, caret: number) => void,
) {
  const { t } = useLocale()
  const session = useRef<Session | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [stopping, setStopping] = useState(false)
  const [error, setError] = useState('')
  const latest = useRef(commit)
  useLayoutEffect(() => {
    latest.current = commit
  })
  const enabled = !!driver

  function abort() {
    const current = session.current
    session.current = null
    current?.engine?.abort()
  }
  useLayoutEffect(() => {
    setPreview(null)
    setError('')
    return abort
  }, [enabled, text, maxLength])

  function cancel() {
    abort()
    setPreview(null)
    field.current?.focus()
  }
  function fail(message?: string) {
    cancel()
    setError(message || t('语音识别失败，请重试。', 'Speech recognition failed. Try again.'))
  }

  function start() {
    const input = field.current
    if (!driver || !input || session.current) return
    const { selectionStart: start, selectionEnd: end } = input
    const current: Session = {}
    session.current = current
    setError('')
    setPreview(text)
    setStopping(false)
    input.focus()
    let speech = ''
    const result = () => text.slice(0, start) + speech + text.slice(end)
    const recognize = driver === true ? browserDictation : driver
    try {
      current.engine = recognize({
        lang: t('zh-CN', 'en-US'),
        onText(part) {
          if (session.current !== current) return
          speech += part
          setPreview(result())
        },
        onError(message) {
          if (session.current === current) fail(message)
        },
        onEnd() {
          if (session.current !== current) return
          session.current = null
          setPreview(null)
          if (!speech.trim()) return fail(t('没有听到声音，请重试。', 'No speech detected. Try again.'))
          if (maxLength !== undefined && result().length > maxLength)
            return fail(
              t(
                '语音内容超出字数限制，请缩短后重试。',
                'Dictation exceeds the character limit. Try a shorter phrase.',
              ),
            )
          latest.current(result(), start + speech.length)
        },
      })
    } catch {
      fail()
    }
  }
  function stop() {
    if (stopping || !session.current) return
    field.current?.focus({ preventScroll: true })
    setStopping(true)
    try {
      session.current.engine?.stop()
    } catch {
      fail()
    }
  }
  return { start, stop, cancel, active: preview !== null, preview, stopping, error }
}
