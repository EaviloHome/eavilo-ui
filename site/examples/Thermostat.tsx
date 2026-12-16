import { useState } from 'react'
import { Thermostat } from '@eavilo/ui'

export default function Example() {
  const [temp, set] = useState(24)
  return <Thermostat value={temp} min={16} max={30} step={1} onChange={set} />
}
