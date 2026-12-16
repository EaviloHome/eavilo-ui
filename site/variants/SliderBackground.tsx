import { useState } from 'react'
import { Sun } from 'lucide-react'
import { Segments, Slider, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [mode, setMode] = useState('flow')
  const [value, setValue] = useState(64)
  const light =
    mode === 'solid'
      ? 'var(--aqua)'
      : 'linear-gradient(105deg, var(--blue), var(--aqua), var(--lime3), var(--amber))'
  const dark = mode === 'solid' ? '#234744' : 'linear-gradient(105deg, #263758, #255754, #574125)'
  return (
    <Stack>
      <Segments
        style={{ alignSelf: 'center' }}
        aria-label={t('背景效果', 'Background effect')}
        value={mode}
        onValueChange={setMode}
        options={[
          { value: 'solid', label: t('纯色', 'Solid') },
          { value: 'gradient', label: t('渐变', 'Gradient') },
          { value: 'flow', label: t('流动', 'Flow') },
        ]}
      />
      <Slider
        aria-label={t('亮度（透明滑块）', 'Brightness (glass)')}
        height="0.75rem"
        background={light}
        animated={mode === 'flow'}
        value={value}
        onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
      />
      <Slider
        aria-label={t('亮度（填充条）', 'Brightness (filled)')}
        variant="filled"
        icon={Sun}
        height={60}
        background={dark}
        fillBackground={light}
        animated={mode === 'flow'}
        value={value}
        onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
      />
    </Stack>
  )
}
