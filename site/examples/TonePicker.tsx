import { useState } from 'react'
import { TonePicker } from '@eavilo/ui'

export default function Example() {
  const [tone, set] = useState('#ffdfac')
  return <TonePicker value={tone} onChange={set} />
}
