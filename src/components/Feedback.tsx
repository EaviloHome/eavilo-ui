import type { HTMLAttributes, ReactNode } from 'react'
import { useLocale } from '../locale.js'
import { Button } from './Primitives.js'
import { Loader } from './Brand.js'

export function InlineError({
  as: Tag = 'p',
  className = '',
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, 'role' | 'children'> & {
  as?: 'p' | 'small' | 'div'
  children: ReactNode
}) {
  return <Tag className={className ? 'error ' + className : 'error'} role="alert" {...rest} />
}

export function Waiting({ src, fullLogo = false }: { src?: string; fullLogo?: boolean }) {
  return (
    <div className="waiting" role="status">
      <Loader src={src} fullLogo={fullLogo} />
    </div>
  )
}
export function Failed({ message, retry }: { message: string; retry: () => void }) {
  const { t } = useLocale()
  return (
    <div className="waiting">
      <p role="alert">{message}</p>
      <Button type="button" onClick={retry}>
        {t('重试', 'Retry')}
      </Button>
    </div>
  )
}
