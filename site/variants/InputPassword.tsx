import { useState, useId } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Icon, Input, Inline, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [show, set] = useState(false)
  const id = useId()
  return (
    <Inline>
      <Input
        id={id}
        autoComplete="off"
        aria-label={t('示例密码', 'Demo password')}
        defaultValue="Eavilo"
        type={show ? 'text' : 'password'}
      />
      <Icon
        icon={show ? EyeOff : Eye}
        aria-controls={id}
        label={show ? t('隐藏密码', 'Hide password') : t('显示密码', 'Show password')}
        onClick={() => set(!show)}
      />
    </Inline>
  )
}
