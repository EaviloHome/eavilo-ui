import { ArrowUpRight } from 'lucide-react'
import { LinkButton, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <LinkButton variant="light" href="#/guide">
      {t('快速开始', 'Quick start')} <ArrowUpRight size={15} />
    </LinkButton>
  )
}
