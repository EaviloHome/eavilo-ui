import { useRef, useState } from 'react'
import { Quote } from 'lucide-react'
import { ChatComposer, Hint, Icon, Inline, Stack, useLocale, type ChatDraft } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const references = [
    {
      id: 'reading',
      label: t('阅读角', 'Reading nook'),
      text: t('沙发旁的落地灯要能单独调光。', 'Dim the floor lamp by the sofa separately.'),
    },
    {
      id: 'evening',
      label: t('晚间场景', 'Evening scene'),
      text: t('晚上十点后，走廊灯调至 20%。', 'Dim the hallway lights to 20% after 10 pm.'),
    },
    {
      id: 'kitchen',
      label: t('厨房', 'Kitchen'),
      text: t('吊柜下方增加一条灯带。', 'Add a light strip under the cabinets.'),
    },
  ]
  const field = useRef<HTMLTextAreaElement>(null)
  const message = useRef<HTMLSpanElement>(null)
  const [draft, setDraft] = useState<ChatDraft>({ text: '', model: 'auto' })
  const [preview, setPreview] = useState<{ context: string; text: string }>()

  function quote() {
    const selection = window.getSelection()
    const excerpt =
      selection &&
      message.current?.contains(selection.anchorNode) &&
      message.current.contains(selection.focusNode)
        ? selection.toString().trim()
        : ''
    const reply = {
      id: 'last',
      label: t('上一条消息', 'Previous message'),
      text: excerpt || preview?.text,
    }
    const others = draft.references?.filter((item) => item.id !== reply.id) ?? []
    setDraft({ ...draft, references: [...others, reply] })
    field.current?.focus()
  }
  return (
    <Stack>
      {preview && (
        <Inline between>
          <Hint role="status">
            <span>
              {t('本地预览 · ', 'Local preview · ') + preview.context}
              {preview.text && (
                <>
                  {' '}
                  · <span ref={message}>{preview.text}</span>
                </>
              )}
            </span>
          </Hint>
          {preview.text.trim() && (
            <Icon
              icon={Quote}
              label={t('引用选中内容或整条消息', 'Quote selection or message')}
              onMouseDown={(e) => e.preventDefault()}
              onClick={quote}
            />
          )}
        </Inline>
      )}
      <ChatComposer
        ref={field}
        value={draft}
        onChange={setDraft}
        references={references}
        models={[
          { value: 'auto', label: 'Auto' },
          { value: 'mini', label: 'Eavilo Mini' },
          { value: 'pro', label: 'Eavilo Pro' },
        ]}
        dictation
        maxFiles={4}
        onSend={({ model, text, references, files }) => {
          const context = [
            model,
            ...(references ?? []).map((item) => item.label),
            ...(files ?? []).map((file) => file.name),
          ].join(' · ')
          setPreview({ context, text })
          setDraft({ text: '', model })
        }}
      />
    </Stack>
  )
}
