import { useState } from 'react'
import { ChatComposer, Hint, Stack, useLocale, type ChatDraft, type ChatUpload } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [draft, setDraft] = useState<ChatDraft>({
    text: '',
    references: [
      {
        id: 'reply',
        label: t('上一条消息', 'Previous message'),
        text: t(
          '请保留客厅现有的书柜，调整沙发的位置。',
          'Keep the living room bookcase and move the sofa.',
        ),
      },
    ],
  })
  const [busy, setBusy] = useState(false)
  const [attempted] = useState(() => new WeakSet<File>())
  const upload: ChatUpload = async (file, { signal, onProgress }) => {
    for (let percent = 10; percent <= 100; percent += 10) {
      await new Promise((resolve) => setTimeout(resolve, 150))
      signal.throwIfAborted()
      onProgress(percent)
      if (percent === 50 && !attempted.has(file)) {
        attempted.add(file)
        throw Error('Simulated upload failure')
      }
    }
    return 'demo-' + file.name
  }
  return (
    <Stack>
      <ChatComposer
        value={draft}
        onChange={setDraft}
        accept="image/*,.txt"
        maxFiles={2}
        upload={upload}
        busy={busy}
        onStop={() => setBusy(false)}
        onSend={() => setBusy(true)}
      />
      <Hint role="status">
        {busy
          ? t('正在模拟生成，点停止可继续编辑。', 'Simulating a response. Press Stop to edit again.')
          : t(
              '选择图片或 TXT 文件试用。点击缩略图可预览图片。首次上传会模拟失败，点击重试即可完成。文件仅保留在本地。',
              'Choose an image or TXT file. Select the thumbnail to preview an image. The first upload simulates a failure. Retry to finish. Files stay on this device.',
            )}
      </Hint>
    </Stack>
  )
}
