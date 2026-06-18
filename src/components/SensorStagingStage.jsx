import DeviceMotionGraph from './DeviceMotionGraph'
import InputPeripheralTracker from './InputPeripheralTracker'
import MediaLoopback from './MediaLoopback'

// <SensorStagingStage /> — real-time sensor + I/O staging area.
export default function SensorStagingStage({ motion, peripherals }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <DeviceMotionGraph motion={motion} />
      <InputPeripheralTracker peripherals={peripherals} />
      <MediaLoopback />
    </div>
  )
}
