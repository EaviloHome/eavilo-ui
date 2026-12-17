import { tr } from '../locale.js'

/** Emit finalized text in increments. Stop flushes pending speech, abort discards it silently. */
export type ChatDictation = (callbacks: {
  lang: string
  onText: (text: string) => void
  onError: (message?: string) => void
  onEnd: () => void
}) => { stop: () => void; abort: () => void }

type Recognition = new () => {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

function errorText(code?: string) {
  switch (code) {
    case 'unsupported':
      return tr('此浏览器不支持语音输入。', 'This browser does not support dictation.')
    case 'not-allowed':
    case 'service-not-allowed':
      return tr('请检查麦克风和语音识别权限。', 'Check microphone and speech recognition permissions.')
    case 'audio-capture':
      return tr('无法使用麦克风，请检查输入设备。', 'Check your microphone and input settings.')
    case 'no-speech':
      return tr('没有听到声音，请重试。', 'No speech detected. Try again.')
    case 'language-not-supported':
      return tr('此浏览器不支持当前语音语言。', 'This browser cannot recognize the selected language.')
    default:
      return tr('语音识别失败，请重试。', 'Speech recognition failed. Try again.')
  }
}

export const browserDictation: ChatDictation = ({ lang, onText, onError, onEnd }) => {
  const browser = globalThis as {
    SpeechRecognition?: Recognition
    webkitSpeechRecognition?: Recognition
  }
  const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
  let engine: InstanceType<Recognition> | undefined
  let stopping = false
  let committed = 0

  function detach(cancel = false) {
    const current = engine
    engine = undefined
    if (!current) return
    current.onresult = current.onerror = current.onend = null
    if (cancel) {
      try {
        current.abort()
      } catch {
        // Some engines reject cancellation after a failed start or stop.
      }
    }
  }

  function finish(error?: string) {
    detach(!!error)
    if (error) onError(errorText(error))
    onEnd()
  }

  if (!Speech) finish('unsupported')
  else {
    try {
      engine = new Speech()
      engine.lang = lang
      engine.continuous = true
      engine.interimResults = false
      engine.onresult = ({ results }) => {
        // Each event includes all prior final results followed by mutable interim ones.
        let text = ''
        while (committed < results.length && results[committed].isFinal) {
          text += results[committed++][0].transcript
        }
        if (engine && text) onText(text)
      }
      engine.onerror = ({ error }) => {
        // Explicit cancellation detaches this listener. An abort reported here
        // is unexpected and must not commit a partial transcript.
        if (engine) finish(error)
      }
      engine.onend = () => {
        if (engine) finish()
      }
      engine.start()
    } catch (error) {
      finish(error instanceof Error && error.name === 'NotAllowedError' ? 'not-allowed' : 'failed')
    }
  }
  return {
    stop() {
      if (!engine || stopping) return
      stopping = true
      try {
        engine.stop()
      } catch {
        finish('failed')
      }
    },
    abort: () => detach(true),
  }
}
