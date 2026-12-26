import { useRef, useState } from 'react'
import { ChatComposer, Hint, Input, Stack, useLocale, type ChatDraft } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const field = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState<ChatDraft>({ text: '' })
  const [preview, setPreview] = useState('')
  return (
    <Stack>
      <ChatComposer
        value={draft}
        onChange={setDraft}
        maxLength={80}
        label={t('一句话描述需求', 'Short request')}
        placeholder={t('输入一句话，按回车发送…', 'Type a short request and press Enter…')}
        renderInput={({ text, label, onChange, onSend, ...props }) => (
          <Input
            {...props}
            ref={field}
            aria-label={label}
            value={text}
            onChange={(event) => onChange(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.keyCode === 229) return
              event.preventDefault()
              if (!event.repeat) onSend()
            }}
          />
        )}
        onSend={({ text, files }) => {
          setPreview([text, ...(files ?? []).map((file) => file.name)].filter(Boolean).join(' · '))
          setDraft({ text: '' })
          field.current?.focus({ preventScroll: true })
        }}
      />
      <Hint role="status">
        {preview
          ? t('本地预览 · ', 'Local preview · ') + preview
          : t('文字和附件只在本机预览。', 'Text and attachments stay on this device.')}
      </Hint>
    </Stack>
  )
}
