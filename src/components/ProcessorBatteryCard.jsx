import Panel, { Row } from './Panel'
import StatusBadge from './StatusBadge'
import { BarMeter } from './Meter'
import { fmtBytes, fmtTime } from '../lib/format'

// <ProcessorBatteryCard /> — logical core distribution, JS heap metrics,
// and a live battery meter with charge/depletion estimates. State is
// lifted into App and passed down so the snapshot reads the same values.
export default function ProcessorBatteryCard({ battery, mem }) {
  const level = battery.level != null ? Math.round(battery.level * 100) : null
  const batteryStatus = !battery.supported
    ? 'crit'
    : battery.charging
      ? 'hud'
      : level != null && level < 20
        ? 'warn'
        : 'ok'

  const heapPct = mem.usedHeap && mem.heapLimit ? (mem.usedHeap / mem.heapLimit) * 100 : null

  return (
    <Panel
      label="Processor & Battery"
      code="<ProcessorBatteryCard/>"
      status={
        <StatusBadge
          level={batteryStatus}
          label={battery.charging ? 'CHARGING' : batteryStatus === 'crit' ? 'NO API' : 'METERING'}
        />
      }
    >
      <div className="space-y-4">
        <BarMeter value={level ?? 0} label="Battery charge" tone={battery.charging ? 'hud' : undefined} />
        <div className="grid grid-cols-2 gap-x-4">
          <Row
            k="Power source"
            v={battery.supported ? (battery.charging ? 'AC / charging' : 'Battery') : 'unknown'}
            tone={battery.charging ? 'hud' : 'ink'}
          />
          <Row
            k={battery.charging ? 'Time to full' : 'Time to empty'}
            v={fmtTime(battery.charging ? battery.chargingTime : battery.dischargingTime)}
          />
          <Row k="Logical cores" v={mem.logicalCores ?? '—'} tone="hud" />
          <Row k="Device memory" v={mem.deviceMemoryGB ? `${mem.deviceMemoryGB} GB` : '—'} />
        </div>

        <div className="pt-1">
          <BarMeter
            value={heapPct ?? 0}
            label={mem.heapSupported ? 'JS heap usage' : 'JS heap (no API)'}
            tone={mem.heapSupported ? undefined : 'crit'}
          />
          <div className="grid grid-cols-3 gap-x-3 mt-2">
            <Row k="Used" v={fmtBytes(mem.usedHeap)} />
            <Row k="Total" v={fmtBytes(mem.totalHeap)} />
            <Row k="Limit" v={fmtBytes(mem.heapLimit)} />
          </div>
        </div>
      </div>
    </Panel>
  )
}
