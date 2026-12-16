import { useState, useEffect } from 'react'
import { Check, X } from 'lucide-react'
import { Button, Icon, Toast, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [notice, set] = useState(0)
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => set(0), 3000)
    return () => window.clearTimeout(timer)
  }, [notice])
  return (
    <>
      <Button type="button" onClick={() => set((n) => n + 1)}>
        {t('显示提示', 'Show message')}
      </Button>
      {!!notice && (
        <Toast>
          <Check size={16} />
          {t('草稿已保存', 'Draft saved')}
          <Icon icon={X} label={t('关闭', 'Close')} size={14} className="small" onClick={() => set(0)} />
        </Toast>
      )}
    </>
  )
}
