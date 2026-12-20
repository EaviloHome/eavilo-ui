import { useState } from 'react'
import { Button, Dialog, DialogActions, Input, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [open, show] = useState(false)
  const [confirm, ask] = useState(false)
  const [text, edit] = useState('')
  function close() {
    show(false)
    ask(false)
    edit('')
  }
  function leave() {
    if (text.trim()) ask(true)
    else close()
  }
  return (
    <>
      <Button onClick={() => show(true)}>{t('写备注', 'Write a note')}</Button>
      {open && (
        <Dialog title={t('备注', 'Note')} onClose={leave}>
          <Input
            data-autofocus
            aria-label={t('备注内容', 'Note text')}
            value={text}
            placeholder={t('输入备注', 'Enter a note')}
            onChange={(e) => edit(e.target.value)}
          />
          <DialogActions>
            <Button onClick={leave}>{t('退出', 'Exit')}</Button>
          </DialogActions>
          {confirm && (
            <Dialog title={t('放弃这条备注？', 'Discard this note?')} onClose={() => ask(false)}>
              <p>
                {t('退出后，刚才输入的内容会丢失。', 'If you exit, the text you entered will be lost.')}
              </p>
              <DialogActions>
                <Button data-autofocus onClick={() => ask(false)}>
                  {t('继续编辑', 'Keep editing')}
                </Button>
                <Button onClick={close}>{t('放弃备注', 'Discard note')}</Button>
              </DialogActions>
            </Dialog>
          )}
        </Dialog>
      )}
    </>
  )
}
