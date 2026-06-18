import { useEffect, useRef, useState } from 'react'

// Top instrument header: identity, measured screen refresh rate (sampled
// via rAF deltas), viewport, and a live UTC clock.
export default function Header({ refreshRate }) {
  const [clock, setClock] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <header className="relative z-10 border-b border-line bg-panel/60 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <h1 className="text-[15px] font-semibold leading-tight">Device Diagnostics</h1>
            <p className="data text-[10.5px] text-muted">local probe suite · no backend</p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <Metric label="refresh" value={refreshRate ? `${refreshRate} Hz` : '—'} tone="hud" />
          <Metric label="viewport" value={`${window.innerWidth}×${window.innerHeight}`} />
          <Metric label="dpr" value={`${window.devicePixelRatio}×`} />
          <Metric label="utc" value={clock.toISOString().slice(11, 19)} tone="ok" />
        </div>
      </div>
    </header>
  )
}

function Metric({ label, value, tone = 'ink' }) {
  const c = { ink: 'text-ink', hud: 'text-hud', ok: 'text-ok' }[tone]
  return (
    <div className="text-right">
      <div className={`data text-[13px] ${c}`}>{value}</div>
      <div className="text-[9.5px] uppercase tracking-[0.15em] text-muted">{label}</div>
    </div>
  )
}

function Logo() {
  return (
    <div className="relative h-9 w-9 rounded-lg border border-line bg-bg grid place-items-center overflow-hidden">
      <div className="absolute inset-0 opacity-30 bg-gradient-to-tr from-hud/0 via-hud/30 to-hud/0 animate-sweep" />
      <svg width="20" height="20" viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="9" fill="none" stroke="#2A3645" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="4.5" fill="none" stroke="#2A3645" strokeWidth="1.5" />
        <path d="M16 16 L16 6 A10 10 0 0 1 24 11 Z" fill="#38BDF8" opacity="0.9" />
        <circle cx="16" cy="16" r="1.6" fill="#4ADE80" />
      </svg>
    </div>
  )
}
