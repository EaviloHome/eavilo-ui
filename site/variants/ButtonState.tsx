import { useEffect, useState } from 'react'
import { Button, Inline, Spinner, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [busy, set] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => set(false), 1600)
    return () => window.clearTimeout(timer)
  }, [busy])
  return (
    <Inline style={{ flexWrap: 'wrap' }}>
      <Button type="button" disabled>
        {t('不可用', 'Disabled')}
      </Button>
      <Button type="button" disabled={busy} aria-busy={busy} variant="primary" onClick={() => set(true)}>
        {busy && <Spinner aria-hidden />}
        {busy ? t('发布中…', 'Publishing…') : t('发布', 'Publish')}
      </Button>
    </Inline>
  )
}
