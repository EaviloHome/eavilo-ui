import { Button, Inline, Stack, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  return (
    <Stack>
      {(['default', 'small'] as const).map((size) => (
        <Inline key={size} style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button type="button" size={size}>
            {t('默认', 'Default')}
          </Button>
          <Button type="button" size={size} variant="primary">
            {t('主要', 'Primary')}
          </Button>
          <Button type="button" size={size} variant="light">
            {t('明亮', 'Light')}
          </Button>
          <Button type="button" size={size} variant="plain">
            {t('简洁', 'Plain')}
          </Button>
          <Button type="button" size={size} danger>
            {t('删除', 'Delete')}
          </Button>
        </Inline>
      ))}
    </Stack>
  )
}
