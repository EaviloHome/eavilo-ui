import { useState } from 'react'
import { PanelRight, X } from 'lucide-react'
import { Button, FocusPanel, Icon, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [open, set] = useState(false)
  const title = t('属性面板', 'Inspector')
  const close = () => set(false)
  return (
    <div>
      <Button type="button" aria-expanded={open} onClick={() => set(!open)}>
        <PanelRight size={16} />
        {title}
      </Button>
      {open && (
        <FocusPanel close={close} label={title} className="surface">
          <Inline between style={{ paddingInline: 8 }}>
            {t('客厅', 'Living room')}
            <Icon icon={X} label={t('关闭', 'Close')} onClick={close} />
          </Inline>
        </FocusPanel>
      )}
    </div>
  )
}
