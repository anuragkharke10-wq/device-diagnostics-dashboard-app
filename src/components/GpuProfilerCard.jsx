import Panel, { Row } from './Panel'
import StatusBadge from './StatusBadge'
import { classifyGpu } from '../lib/gpuProfiler'

// GPU Hardware Performance Profiler — renders the unmasked vendor/renderer
// and capability limits read from a throwaway WebGL context (profiled in App).
export default function GpuProfilerCard({ gpu }) {
  const status = !gpu ? 'idle' : gpu.supported ? (gpu.masked ? 'warn' : 'ok') : 'crit'

  return (
    <Panel
      label="GPU Performance Profiler"
      code="WebGL"
      status={<StatusBadge level={status} label={gpu?.api || 'PROBING'} />}
    >
      {gpu?.supported ? (
        <div className="space-y-3">
          <div className="rounded-md border border-line bg-bg/50 p-3">
            <div className="text-[10px] uppercase tracking-wider text-muted">Family</div>
            <div className="data text-[15px] text-signal mt-0.5">{classifyGpu(gpu.renderer)}</div>
            <div className="data text-[11px] text-muted mt-1 break-words leading-snug">{gpu.renderer}</div>
          </div>
          <div className="grid grid-cols-2 gap-x-4">
            <Row k="Vendor" v={gpu.vendor} />
            <Row k="Max texture" v={`${gpu.maxTextureSize}px`} />
            <Row k="Renderbuffer" v={`${gpu.maxRenderbuffer}px`} />
            <Row k="Viewport" v={Array.isArray(gpu.maxViewport) ? gpu.maxViewport.join('×') : '—'} />
            <Row k="Extensions" v={gpu.extensions} tone="hud" />
            <Row k="Masked" v={gpu.masked ? 'yes' : 'no'} tone={gpu.masked ? 'warn' : 'ok'} />
          </div>
          {gpu.masked && (
            <p className="text-[11px] text-warn/90 leading-snug">
              Vendor/renderer are masked by this browser's privacy settings — exact model hidden.
            </p>
          )}
        </div>
      ) : (
        <p className="text-[12px] text-muted py-4 text-center">{gpu?.reason || 'Probing GPU…'}</p>
      )}
    </Panel>
  )
}
