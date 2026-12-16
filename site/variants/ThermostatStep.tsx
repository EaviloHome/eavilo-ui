import { useState } from 'react'
import { Thermostat } from '@eavilo/ui'
export default function Example() {
  const [value, set] = useState(22)
  return <Thermostat min={20} max={24} step={0.5} value={value} onChange={set} />
}
