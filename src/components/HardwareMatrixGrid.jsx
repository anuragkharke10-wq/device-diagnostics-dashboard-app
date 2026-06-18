import ProcessorBatteryCard from './ProcessorBatteryCard'
import NetworkPipelineTelemetry from './NetworkPipelineTelemetry'
import GpuProfilerCard from './GpuProfilerCard'

// <HardwareMatrixGrid /> — top metric rows: compute/power, network, GPU.
export default function HardwareMatrixGrid({ battery, mem, net, gpu, onNetworkResult }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <ProcessorBatteryCard battery={battery} mem={mem} />
      <NetworkPipelineTelemetry net={net} onResult={onNetworkResult} />
      <GpuProfilerCard gpu={gpu} />
    </div>
  )
}
