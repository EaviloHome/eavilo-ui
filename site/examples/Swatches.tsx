import { useState } from 'react'
import { Swatches } from '@eavilo/ui'

export default function Example() {
  const [color, change] = useState('#52766e')
  return <Swatches color={color} change={change} />
}
