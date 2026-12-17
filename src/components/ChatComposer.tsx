import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { ArrowUp, AudioLines, Check, Mic, Paperclip, Square, X } from 'lucide-react'
import { useLocale } from '../locale.js'
import { Icon } from './Actions.js'
import { Textarea, Select, type SelectOption } from './Primitives.js'
import { useChatReferences, type ChatReference } from './ChatReferences.js'
import { useChatFiles, type ChatUpload } from './ChatAttachments.js'
import { useChatDictation } from './useChatDictation.js'
import type { ChatDictation } from './dictation.js'

export type { ChatReference, ChatUpload, ChatDictation }

export type ChatDraft = {
  text: string
  model?: string
  references?: readonly ChatReference[]
  files?: readonly File[]
}
export type ChatMessage = ChatDraft & { uploads: readonly { file: File; id: string }[] }
export type ChatComposerProps = {
  value: ChatDraft
  onChange: (draft: ChatDraft) => void
  onSend: (message: ChatMessage) => void
  models?: readonly SelectOption[]
  references?: readonly ChatReference[]
  onOpenReference?: (item: ChatReference) => void
  attachments?: boolean
  accept?: string
  maxFiles?: number
  upload?: ChatUpload
  dictation?: boolean | ChatDictation
  busy?: boolean
  onStop?: () => void
  disabled?: boolean
  label?: string
  placeholder?: string
  maxLength?: number
  className?: string
  ref?: Ref<HTMLTextAreaElement>
}

const emptyFiles: readonly File[] = []

export function ChatComposer({
  value,
  onChange,
  onSend,
  models,
  references = [],
  onOpenReference,
  attachments = true,
  accept,
  maxFiles,
  upload,
  dictation = false,
  busy = false,
  onStop,
  disabled = false,
  label,
  placeholder,
  maxLength,
  className = '',
  ref,
}: ChatComposerProps) {
  const { t } = useLocale()
  const field = useRef<HTMLTextAreaElement>(null)
  useImperativeHandle(ref, () => field.current!, [])
  const caret = useRef<number | undefined>(undefined)
  const [dragging, setDragging] = useState(false)
  const locked = disabled || busy
  const { text, references: selected = [], files = emptyFiles } = value
  const model = value.model ?? models?.find((item) => !item.disabled)?.value

  function edit(patch: Partial<ChatDraft>, position?: number) {
    caret.current = position
    onChange({ ...value, ...patch })
    field.current?.focus({ preventScroll: true })
  }
  const voice = useChatDictation(field, !locked && dictation, text, maxLength, (next, position) =>
    edit({ text: next }, position),
  )
  const blocked = locked || voice.active
  const quotes = useChatReferences({
    field,
    text,
    selected,
    options: references,
    onOpen: onOpenReference,
    disabled: blocked,
    change: (text, references, position) => edit({ text, references }, position),
  })
  const media = useChatFiles({
    files,
    upload,
    accept,
    maxFiles,
    disabled: blocked,
    onChange: (files) => edit({ files }),
  })
  const canAttach = !blocked && attachments
  const canSend =
    !blocked &&
    !media.pending &&
    (!!text.trim() || !!files.length) &&
    (!models?.length || models.some((item) => item.value === model && !item.disabled)) &&
    (maxLength === undefined || text.length <= maxLength)
  const content = voice.preview ?? text
  function send() {
    if (!canSend) return
    quotes.close()
    media.clearIssues()
    onSend({ ...value, model, uploads: media.uploads })
    field.current?.focus({ preventScroll: true })
  }

  useLayoutEffect(() => {
    const input = field.current!
    if (caret.current !== undefined) {
      input.setSelectionRange(caret.current, caret.current)
      caret.current = undefined
    }
  })
  useLayoutEffect(() => {
    if (CSS.supports('field-sizing', 'content')) return
    const input = field.current!
    let width = -1
    const resize = () => {
      if (input.offsetWidth === width) return
      width = input.offsetWidth
      const scroll = input.scrollTop
      input.style.height = 'auto'
      input.style.height = input.scrollHeight + 'px'
      input.scrollTop = scroll
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(input)
    return () => observer.disconnect()
  }, [content, placeholder])

  return (
    <div
      className={'chat-composer surface ' + className}
      data-disabled={disabled || undefined}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        e.dataTransfer.dropEffect = canAttach ? 'copy' : 'none'
        setDragging(canAttach)
      }}
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)))
          setDragging(false)
      }}
      onDrop={(e) => {
        setDragging(false)
        if (!e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        if (canAttach) media.add(e.dataTransfer.files)
      }}
      onKeyDown={(e) => {
        if (voice.active && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          voice.cancel()
        }
      }}
    >
      {quotes.tray}
      {attachments && media.input}
      {media.tray}
      <Textarea
        ref={field}
        className="chat-text"
        aria-label={label ?? t('消息', 'Message')}
        placeholder={
          placeholder ??
          (references.length
            ? t('输入消息，按 @ 引用…', 'Message or @ to reference…')
            : t('输入消息…', 'Write a message…'))
        }
        value={content}
        maxLength={maxLength}
        rows={2}
        disabled={disabled}
        readOnly={busy || voice.active}
        {...quotes.fieldProps}
        onChange={(e) => {
          quotes.search(e.currentTarget)
          onChange({ ...value, text: e.currentTarget.value })
        }}
        onPaste={(e) => {
          if (!e.clipboardData.files.length) return
          if (canAttach) {
            e.preventDefault()
            quotes.close()
            media.add(e.clipboardData.files)
          }
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.keyCode === 229 || blocked) return
          if (quotes.keyDown(e)) return
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            e.stopPropagation()
            if (!e.repeat) send()
          }
        }}
      />
      {quotes.popup}
      {voice.error && (
        <p role="alert" className="error">
          {voice.error}
        </p>
      )}
      <div className="chat-tools" data-tools>
        {voice.active ? (
          <>
            <span className="chat-listening" role="status">
              <AudioLines size={18} aria-hidden />
              {voice.stopping ? t('正在转写…', 'Transcribing…') : t('正在听…', 'Listening…')}
            </span>
            <Icon icon={X} label={t('取消语音输入', 'Cancel dictation')} onClick={voice.cancel} />
            <Icon
              icon={Check}
              className="chat-send"
              label={t('完成语音输入', 'Finish dictation')}
              disabled={voice.stopping}
              onClick={voice.stop}
            />
          </>
        ) : (
          <>
            {attachments && (
              <Icon
                icon={Paperclip}
                label={t('添加附件', 'Attach files')}
                disabled={!canAttach}
                onClick={media.pick}
              />
            )}
            {quotes.trigger}
            {!!models?.length && (
              <Select
                className="chat-model plain"
                label={t('切换模型', 'Switch model')}
                options={models}
                value={model ?? ''}
                onValueChange={(model) => edit({ model })}
                disabled={locked}
              />
            )}
            <span className="chat-space" />
            {dictation && (
              <Icon
                icon={Mic}
                label={t('语音输入', 'Dictate')}
                disabled={locked}
                onClick={voice.start}
              />
            )}
            {busy ? (
              <Icon
                icon={Square}
                size={14}
                label={t('停止生成', 'Stop generating')}
                className="chat-send chat-stop"
                disabled={disabled || !onStop}
                onClick={onStop}
              />
            ) : (
              <Icon
                icon={ArrowUp}
                size={20}
                className="chat-send"
                label={t('发送', 'Send')}
                keys="Enter"
                disabled={!canSend}
                onClick={send}
              />
            )}
          </>
        )}
      </div>
      {dragging && canAttach && (
        <div className="chat-drop">
          <Paperclip size={20} />
          {t('松开添加附件', 'Drop files here')}
        </div>
      )}
    </div>
  )
}
