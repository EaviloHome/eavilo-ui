import assert from 'node:assert/strict'
import { test } from 'node:test'
import { browserDictation } from '../dist/components/dictation.js'
import { setLocale } from '../dist/locale.js'

function listen(t, property, failStart = false) {
  let engine
  const events = []
  if (property) {
    globalThis[property] = class {
      start() {
        engine = this
        if (failStart) throw new DOMException('Permission denied', 'NotAllowedError')
      }
      stop() {
        events.push('stop')
      }
      abort() {
        events.push('abort')
        this.onerror?.({ error: 'aborted' })
        this.onend?.()
      }
    }
    t.after(() => delete globalThis[property])
  }
  const session = browserDictation({
    lang: 'zh-CN',
    onText: (text) => events.push(text),
    onError: (message) => events.push(message),
    onEnd: () => events.push('end'),
  })
  return { engine, session, events }
}

test('Dictation degrades gracefully when no browser recognizer is installed', (t) => {
  const { session, events } = listen(t)
  session.stop()
  session.abort()
  assert.deepEqual(events, ['此浏览器不支持语音输入。', 'end'])
})

test('Dictation commits each final result once, including results after stop', (t) => {
  const { session, engine, events } = listen(t, 'SpeechRecognition')
  assert.equal(engine.lang, 'zh-CN')
  assert.equal(engine.continuous, true)
  assert.equal(engine.interimResults, false)
  const result = (transcript, isFinal = true) => ({ isFinal, 0: { transcript } })
  const first = result('灯光')
  engine.onresult({ results: [first, result('跳', false)] })
  engine.onresult({ results: [first] })
  session.stop()
  session.stop()
  engine.onresult({ results: [first, result('调至'), result(' 50%')] })
  engine.onend()
  session.abort()
  assert.deepEqual(events, ['灯光', 'stop', '调至 50%', 'end'])
  assert.equal(engine.onresult, null)
  assert.equal(engine.onerror, null)
  assert.equal(engine.onend, null)
})

test('Cancelling prefixed speech recognition is silent and detaches pending callbacks', (t) => {
  const { session, engine, events } = listen(t, 'webkitSpeechRecognition')
  const { onresult, onend } = engine
  session.abort()
  session.abort()
  session.stop()
  onresult({ results: [{ isFinal: true, 0: { transcript: 'late' } }] })
  onend()
  assert.deepEqual(events, ['abort'])
})

test('An unexpected recognition abort reports failure before ending', (t) => {
  const { engine, events } = listen(t, 'SpeechRecognition')
  engine.onresult({ results: [{ isFinal: true, 0: { transcript: '半句话' } }] })
  engine.onerror({ error: 'aborted' })
  assert.deepEqual(events, ['半句话', 'abort', '语音识别失败，请重试。', 'end'])
})

test('Dictation reports a synchronous permission failure and an asynchronous error once each', (t) => {
  const first = listen(t, 'SpeechRecognition', true)
  assert.deepEqual(first.events, ['abort', '请检查麦克风和语音识别权限。', 'end'])
  setLocale('en')
  t.after(() => setLocale('zh'))
  const second = listen(t, 'SpeechRecognition')
  const { onend } = second.engine
  second.engine.onerror({ error: 'no-speech' })
  onend()
  assert.deepEqual(second.events, ['abort', 'No speech detected. Try again.', 'end'])
})
