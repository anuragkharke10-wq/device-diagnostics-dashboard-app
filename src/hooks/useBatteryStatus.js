import { useEffect, useState } from 'react'
import { logEvent } from './useDiagnosticLog'

// Binds directly to the Battery Status API listener nodes so updates are
// event-driven (chargingchange, levelchange, ...) rather than polled.
export function useBatteryStatus() {
  const [state, setState] = useState({
    supported: 'getBattery' in navigator,
    loading: 'getBattery' in navigator,
    level: null,
    charging: null,
    chargingTime: null,
    dischargingTime: null,
  })

  useEffect(() => {
    if (!('getBattery' in navigator)) {
      logEvent('Battery Status API not exposed by this browser', 'warn', 'battery')
      return
    }
    let battery
    const read = () =>
      setState({
        supported: true,
        loading: false,
        level: battery.level,
        charging: battery.charging,
        chargingTime: battery.chargingTime,
        dischargingTime: battery.dischargingTime,
      })

    const onCharging = () =>
      logEvent(`Power state → ${battery.charging ? 'charging' : 'on battery'}`, 'info', 'battery')

    navigator.getBattery().then((b) => {
      battery = b
      read()
      logEvent(`Battery bound · ${Math.round(b.level * 100)}%`, 'ok', 'battery')
      b.addEventListener('levelchange', read)
      b.addEventListener('chargingchange', () => {
        read()
        onCharging()
      })
      b.addEventListener('chargingtimechange', read)
      b.addEventListener('dischargingtimechange', read)
    })

    return () => {
      if (!battery) return
      battery.removeEventListener('levelchange', read)
      battery.removeEventListener('chargingtimechange', read)
      battery.removeEventListener('dischargingtimechange', read)
    }
  }, [])

  return state
}
