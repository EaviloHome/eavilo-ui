import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, Dialog, DialogActions, Input, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [open, set] = useState(false)
  const [name, save] = useState('')
  const close = () => set(false)
  return (
    <>
      <Button type="button" onClick={() => set(true)}>
        <Plus size={16} />
        {name || t('新建家庭', 'New home')}
      </Button>
      {open && (
        <Dialog title={t('家庭信息', 'Home details')} onClose={close}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              save(String(new FormData(e.currentTarget).get('home')).trim())
              close()
            }}
          >
            <label>
              {t('家庭名称', 'Home name')}
              <Input name="home" required data-autofocus defaultValue={name} maxLength={24} />
            </label>
            <DialogActions>
              <Button type="button" variant="plain" onClick={close}>
                {t('取消', 'Cancel')}
              </Button>
              <Button type="submit" variant="primary">
                {t('保存', 'Save')}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      )}
    </>
  )
}
