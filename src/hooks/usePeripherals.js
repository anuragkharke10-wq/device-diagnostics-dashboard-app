import { useEffect, useRef, useState } from 'react'
import { logEvent } from './useDiagnosticLog'

// Tracks connected/active input peripherals: last key, pointer position
// and buttons, gamepads (Gamepad API), audio in/out device counts
// (enumerateDevices), and whether the Web Bluetooth API is present.
export function usePeripherals() {
  const [keyboard, setKeyboard] = useState({ lastKey: null, code: null, count: 0 })
  const [pointer, setPointer] = useState({ x: 0, y: 0, buttons: 0, type: null })
  const [gamepads, setGamepads] = useState([])
  const [audio, setAudio] = useState({ inputs: null, outputs: null, cams: null })
  const bluetooth = typeof navigator.bluetooth !== 'undefined'
  const raf = useRef(null)

  // Keyboard
  useEffect(() => {
    const onKey = (e) => {
      setKeyboard((k) => ({ lastKey: e.key, code: e.code, count: k.count + 1 }))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Pointer
  useEffect(() => {
    const onMove = (e) =>
      setPointer({ x: e.clientX, y: e.clientY, buttons: e.buttons, type: e.pointerType })
    const onDown = (e) => setPointer((p) => ({ ...p, buttons: e.buttons }))
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onDown)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onDown)
    }
  }, [])

  // Gamepads — Gamepad API has no reliable per-frame event, so poll via rAF.
  useEffect(() => {
    const onConnect = (e) =>
      logEvent(`Gamepad connected · ${e.gamepad.id}`, 'ok', 'peripheral')
    const onDisconnect = (e) =>
      logEvent(`Gamepad disconnected · ${e.gamepad.id}`, 'warn', 'peripheral')
    window.addEventListener('gamepadconnected', onConnect)
    window.addEventListener('gamepaddisconnected', onDisconnect)

    const loop = () => {
      const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []
      setGamepads(
        pads.map((p) => ({
          id: p.id,
          index: p.index,
          buttons: p.buttons.filter((b) => b.pressed).length,
          axes: p.axes.map((a) => Math.round(a * 100) / 100),
        }))
      )
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf.current)
      window.removeEventListener('gamepadconnected', onConnect)
      window.removeEventListener('gamepaddisconnected', onDisconnect)
    }
  }, [])

  // Audio / video device counts via enumerateDevices.
  useEffect(() => {
    const enumerate = async () => {
      if (!navigator.mediaDevices?.enumerateDevices) return
      try {
        const devices = await navigator.mediaDevices.enumerateDevices()
        setAudio({
          inputs: devices.filter((d) => d.kind === 'audioinput').length,
          outputs: devices.filter((d) => d.kind === 'audiooutput').length,
          cams: devices.filter((d) => d.kind === 'videoinput').length,
        })
      } catch {
        /* ignore */
      }
    }
    enumerate()
    navigator.mediaDevices?.addEventListener?.('devicechange', enumerate)
    return () => navigator.mediaDevices?.removeEventListener?.('devicechange', enumerate)
  }, [])

  return { keyboard, pointer, gamepads, audio, bluetooth }
}
