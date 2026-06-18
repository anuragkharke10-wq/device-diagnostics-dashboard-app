import { useEffect, useState } from 'react'
import { logEvent } from './useDiagnosticLog'

// Binds to the Network Information API (navigator.connection) and its
// 'change' event to track link class, downlink and RTT estimates live.
export function useNetworkInfo() {
  const conn =
    navigator.connection || navigator.mozConnection || navigator.webkitConnection

  const [state, setState] = useState(() => read(conn))

  useEffect(() => {
    const onLine = () => {
      setState((s) => ({ ...s, online: navigator.onLine }))
      logEvent(navigator.onLine ? 'Link up' : 'Link down', navigator.onLine ? 'ok' : 'crit', 'network')
    }
    window.addEventListener('online', onLine)
    window.addEventListener('offline', onLine)

    if (!conn) return () => {
      window.removeEventListener('online', onLine)
      window.removeEventListener('offline', onLine)
    }

    const onChange = () => {
      setState(read(conn))
      logEvent(`Network class → ${conn.effectiveType?.toUpperCase() ?? 'n/a'}`, 'info', 'network')
    }
    conn.addEventListener('change', onChange)
    return () => {
      conn.removeEventListener('change', onChange)
      window.removeEventListener('online', onLine)
      window.removeEventListener('offline', onLine)
    }
  }, [conn])

  return state
}

function read(conn) {
  return {
    supported: !!conn,
    online: navigator.onLine,
    effectiveType: conn?.effectiveType ?? null,
    type: conn?.type ?? null,
    downlink: conn?.downlink ?? null,
    rtt: conn?.rtt ?? null,
    saveData: conn?.saveData ?? null,
  }
}
