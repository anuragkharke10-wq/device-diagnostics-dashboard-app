import { useState } from 'react'
import Panel, { Row } from './Panel'
import StatusBadge from './StatusBadge'
import { runPingMatrix, estimateThroughput } from '../lib/networkPing'
import { logEvent } from '../hooks/useDiagnosticLog'
import { fmtMs } from '../lib/format'

// <NetworkPipelineTelemetry /> — live link class + an interactive RTT /
// jitter / throughput probe that times real requests to the origin.
export default function NetworkPipelineTelemetry({ net, onResult }) {
  const [test, setTest] = useState(null)
  const [busy, setBusy] = useState(false)

  const status = !net.online ? 'crit' : net.supported ? 'ok' : 'warn'

  async function probe() {
    setBusy(true)
    logEvent('Network latency probe started', 'info', 'network')
    try {
      const [ping, thr] = await Promise.all([runPingMatrix(), estimateThroughput()])
      const merged = { ...ping, throughput: thr }
      setTest(merged)
      onResult?.(merged)
      logEvent(
        ping.ok ? `Probe done · avg ${ping.avgRtt}ms · jitter ${ping.jitter}ms` : 'Probe failed',
        ping.ok ? 'ok' : 'crit',
        'network'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel
      label="Network Pipeline Telemetry"
      code="<NetworkPipelineTelemetry/>"
      status={<StatusBadge level={status} label={net.online ? 'CONNECTED' : 'OFFLINE'} />}
    >
      <div className="grid grid-cols-2 gap-x-4">
        <Row k="Link class" v={net.effectiveType ? net.effectiveType.toUpperCase() : '—'} tone="hud" />
        <Row k="Connection" v={net.online ? 'online' : 'offline'} tone={net.online ? 'ok' : 'crit'} />
        <Row k="Downlink (est.)" v={net.downlink != null ? `${net.downlink} Mb/s` : '—'} />
        <Row k="RTT (est.)" v={net.rtt != null ? `${net.rtt} ms` : '—'} />
        <Row k="Data saver" v={net.saveData == null ? '—' : net.saveData ? 'on' : 'off'} />
        <Row k="API" v={net.supported ? 'NetworkInformation' : 'not exposed'} tone={net.supported ? 'ink' : 'warn'} />
      </div>

      <button
        onClick={probe}
        disabled={busy}
        className="mt-3.5 w-full rounded-md border border-hud/30 bg-hud/10 py-2 text-[12px] font-medium text-hud transition hover:bg-hud/20 disabled:opacity-50"
      >
        {busy ? 'Running ping matrix…' : 'Run latency / throughput probe'}
      </button>

      {test?.ok && (
        <div className="mt-3 rounded-md border border-line bg-bg/50 p-3">
          <div className="grid grid-cols-4 gap-2 text-center">
            <Stat label="min" v={fmtMs(test.minRtt)} />
            <Stat label="avg" v={fmtMs(test.avgRtt)} tone="hud" />
            <Stat label="max" v={fmtMs(test.maxRtt)} />
            <Stat label="jitter" v={fmtMs(test.jitter)} tone={test.jitter > 30 ? 'warn' : 'ok'} />
          </div>
          <Sparkline series={test.series} />
          <div className="mt-2 flex justify-between text-[11px] text-muted">
            <span>loss {test.loss.toFixed(0)}%</span>
            {test.throughput?.ok && <span className="data text-signal">{test.throughput.mbps} Mb/s</span>}
          </div>
        </div>
      )}
    </Panel>
  )
}

function Stat({ label, v, tone = 'ink' }) {
  const c = { ink: 'text-ink', hud: 'text-hud', ok: 'text-ok', warn: 'text-warn' }[tone]
  return (
    <div>
      <div className={`data text-[12.5px] ${c}`}>{v}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
    </div>
  )
}

function Sparkline({ series = [] }) {
  const vals = series.filter((v) => v != null)
  if (vals.length < 2) return null
  const max = Math.max(...vals)
  const w = 100
  const h = 28
  const pts = series
    .map((v, i) => {
      const x = (i / (series.length - 1)) * w
      const y = v == null ? h : h - (v / max) * h
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 w-full" preserveAspectRatio="none" height="32">
      <polyline points={pts} fill="none" stroke="#38BDF8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
