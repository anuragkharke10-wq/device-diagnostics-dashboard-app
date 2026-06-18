const MAP = {
  ok: { dot: 'bg-ok', text: 'text-ok', label: 'ONLINE' },
  warn: { dot: 'bg-warn', text: 'text-warn', label: 'DEGRADED' },
  crit: { dot: 'bg-crit', text: 'text-crit', label: 'UNAVAILABLE' },
  idle: { dot: 'bg-muted', text: 'text-muted', label: 'IDLE' },
  hud: { dot: 'bg-hud', text: 'text-hud', label: 'ACTIVE' },
}

export default function StatusBadge({ level = 'idle', label, pulse = true }) {
  const m = MAP[level] || MAP.idle
  return (
    <span className="inline-flex items-center gap-1.5 shrink-0">
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot} ${pulse && level !== 'idle' ? 'animate-blip' : ''}`} />
      <span className={`data text-[10px] font-medium tracking-wider ${m.text}`}>
        {label || m.label}
      </span>
    </span>
  )
}
