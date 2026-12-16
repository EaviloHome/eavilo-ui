import { useState } from 'react'
import { MenuButton, MenuItem, Pop, Dialog, Input, useLocale } from '@eavilo/ui'
import { PenLine } from 'lucide-react'
export default function Example() {
  const { t } = useLocale()
  const [open, show] = useState(false)
  const [text, set] = useState('')
  const title = t('重命名', 'Rename')
  return (
    <>
      <Pop
        button={(expanded) => (
          <MenuButton expanded={expanded} label={text || t('我的家庭', 'My household')} />
        )}
      >
        {(close) => (
          <MenuItem
            onClick={() => {
              close()
              show(true)
            }}
          >
            <PenLine size={16} />
            {title}
          </MenuItem>
        )}
      </Pop>
      {open && (
        <Dialog title={title} onClose={() => show(false)}>
          <Input
            data-autofocus
            aria-label={title}
            value={text}
            maxLength={20}
            onChange={(e) => set(e.currentTarget.value)}
          />
        </Dialog>
      )}
    </>
  )
}
