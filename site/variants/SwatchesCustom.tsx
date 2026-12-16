import { useState } from 'react'
import { Swatches } from '@eavilo/ui'
const colors = ['#efddc9', '#e3bd9c', '#c8a78b', '#99806c', '#957257', '#694d3a']
export default function Example() {
  const [color, set] = useState(colors[2])
  return <Swatches color={color} colors={colors} change={set} />
}
