import { memo } from 'react'
import type { LucideIcon } from 'lucide-react'

/** The same disc serves as the device marker and the moving cap of a light switch. */
export const PinDisc = memo(function PinDisc({ icon: Glyph }: { icon: LucideIcon }) {
  return (
    <span className="coin-material">
      <span className="coin-lit" />
      <Glyph className="pin-glyph" />
    </span>
  )
})
