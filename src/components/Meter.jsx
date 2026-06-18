// Linear meter. value/max → filled track, colour follows thresholds.
export function BarMeter({ value, max = 100, tone, label, unit = '%', height = 8 }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const auto = pct > 85 ? 'crit' : pct > 65 ? 'warn' : 'ok'
  const color = { ok: '#4ADE80', warn: '#FBBF24', crit: '#F87171', hud: '#38BDF8', signal: '#A78BFA' }[
    tone || auto
  ]
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] text-muted">{label}</span>
        <span className="data text-[12px] text-ink">
          {value == null ? '—' : Math.round(pct)}
          {unit}
        </span>
      </div>
      <div className="w-full rounded-full bg-line overflow-hidden" style={{ height }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 12px -2px ${color}` }}
        />
      </div>
    </div>
  )
}

