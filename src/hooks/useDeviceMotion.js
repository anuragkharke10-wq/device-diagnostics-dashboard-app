import { useCallback, useEffect, useRef, useState } from 'react'
import { logEvent } from './useDiagnosticLog'

// Captures gyroscope/accelerometer vectors via DeviceOrientation +
// DeviceMotion events. iOS 13+ requires an explicit permission request
// triggered by a user gesture, so activation is gated behind enable().
export function useDeviceMotion() {
  const [enabled, setEnabled] = useState(false)
  const [permission, setPermission] = useState('unknown')
  const [orientation, setOrientation] = useState({ alpha: null, beta: null, gamma: null })
  const [accel, setAccel] = useState({ x: null, y: null, z: null })
  const buffer = useRef([])

  const needsPermission =
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof DeviceOrientationEvent.requestPermission === 'function'

  const onOrient = useCallback((e) => {
    setOrientation({ alpha: e.alpha, beta: e.beta, gamma: e.gamma })
    const sample = { t: Date.now(), x: e.gamma ?? 0, y: e.beta ?? 0, z: e.alpha ?? 0 }
    buffer.current = [...buffer.current.slice(-119), sample]
  }, [])

  const onMotion = useCallback((e) => {
    const a = e.accelerationIncludingGravity || e.acceleration
    if (a) setAccel({ x: a.x, y: a.y, z: a.z })
  }, [])

  const enable = useCallback(async () => {
    try {
      if (needsPermission) {
        const res = await DeviceOrientationEvent.requestPermission()
        setPermission(res)
        if (res !== 'granted') {
          logEvent('Motion sensor permission denied', 'warn', 'motion')
          return
        }
      } else {
        setPermission('granted')
      }
      window.addEventListener('deviceorientation', onOrient)
      window.addEventListener('devicemotion', onMotion)
      setEnabled(true)
      logEvent('Motion sensors armed', 'ok', 'motion')
    } catch (err) {
      logEvent(`Motion sensor error: ${err.message}`, 'crit', 'motion')
    }
  }, [needsPermission, onOrient, onMotion])

  const disable = useCallback(() => {
    window.removeEventListener('deviceorientation', onOrient)
    window.removeEventListener('devicemotion', onMotion)
    setEnabled(false)
    logEvent('Motion sensors disarmed', 'info', 'motion')
  }, [onOrient, onMotion])

  useEffect(() => () => {
    window.removeEventListener('deviceorientation', onOrient)
    window.removeEventListener('devicemotion', onMotion)
  }, [onOrient, onMotion])

  const supported = typeof DeviceOrientationEvent !== 'undefined'
  return { supported, needsPermission, permission, enabled, orientation, accel, buffer, enable, disable }
}
