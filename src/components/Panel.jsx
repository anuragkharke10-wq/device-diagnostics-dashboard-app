// Framed instrument panel used across the dashboard. Header strip with a
// label, optional status node on the right, and a body slot.
export default function Panel({ label, code, status, children, className = '' }) {
  return (
    <section
      className={`relative rounded-lg border border-line bg-panel/70 backdrop-blur-sm overflow-hidden ${className}`}
    >
      <header className="flex items-center justify-between gap-3 border-b border-line px-3.5 py-2.5">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2 className="text-[13px] font-semibold tracking-wide text-ink truncate">{label}</h2>
          {code && <span className="data text-[10px] text-muted shrink-0">{code}</span>}
        </div>
        {status}
      </header>
      <div className="p-3.5">{children}</div>
    </section>
  )
}

export function Row({ k, v, mono = true, tone = 'ink' }) {
  const toneClass =
    { ink: 'text-ink', ok: 'text-ok', warn: 'text-warn', crit: 'text-crit', hud: 'text-hud', muted: 'text-muted' }[
      tone
    ] || 'text-ink'
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 border-b border-line/50 last:border-0">
      <span className="text-[12px] text-muted">{k}</span>
      <span className={`${mono ? 'data' : ''} text-[12.5px] ${toneClass} text-right truncate`}>{v}</span>
    </div>
  )
}
