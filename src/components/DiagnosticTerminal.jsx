import { useEffect, useRef } from 'react'
import Panel from './Panel'
import StatusBadge from './StatusBadge'
import { useDiagnosticLog, logEvent } from '../hooks/useDiagnosticLog'

const LEVEL_COLOR = {
  info: 'text-muted',
  ok: 'text-ok',
  warn: 'text-warn',
  crit: 'text-crit',
}

// <DiagnosticTerminal /> — bottom-docked workspace. Read-only chronological
// log that auto-scrolls on new structural events, plus the three control
// commands: run full test, clear caches, download blueprint.
export default function DiagnosticTerminal({ onRunTest, onDownload }) {
  const { entries, clear } = useDiagnosticLog()
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [entries])

  function handleClear() {
    clear()
    logEvent('Data caches cleared', 'info', 'system')
  }

  return (
    <Panel
      label="Diagnostic Terminal"
      code="<DiagnosticTerminal/>"
      status={<StatusBadge level="ok" label={`${entries.length} EVENTS`} pulse={false} />}
    >
      <div className="h-56 overflow-y-auto scroll-thin rounded-md border border-line bg-bg/70 p-3 data text-[11.5px] leading-relaxed">
        {entries.length === 0 ? (
          <p className="text-muted">System log empty. Run a test or interact with a panel to generate events.</p>
        ) : (
          entries.map((e) => (
            <div key={e.id} className="flex gap-2.5 whitespace-pre-wrap">
              <span className="text-line-hi shrink-0">{e.ts.slice(11, 19)}</span>
              <span className={`shrink-0 ${LEVEL_COLOR[e.level]}`}>[{e.source}]</span>
              <span className="text-ink/90">{e.message}</span>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          onClick={onRunTest}
          className="rounded-md border border-ok/30 bg-ok/10 py-2 text-[12px] font-medium text-ok transition hover:bg-ok/20"
        >
          Run comprehensive system test
        </button>
        <button
          onClick={handleClear}
          className="rounded-md border border-line bg-panel-hi py-2 text-[12px] font-medium text-ink transition hover:border-line-hi"
        >
          Clear data caches
        </button>
        <button
          onClick={onDownload}
          className="rounded-md border border-hud/30 bg-hud/10 py-2 text-[12px] font-medium text-hud transition hover:bg-hud/20"
        >
          Download diagnostic blueprint
        </button>
      </div>
    </Panel>
  )
}
