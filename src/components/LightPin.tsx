import { LightSwitchControl, type LightPinSelection, type LightSwitchProps } from './LightSwitch.js'

export type LightPinProps = LightSwitchProps & LightPinSelection

/** A fixed target that opens a light first, then controls it while selected. */
export function LightPin({ selected, onSelect, deviceId, ...props }: LightPinProps) {
  return <LightSwitchControl {...props} pin={{ selected, onSelect, deviceId }} />
}
