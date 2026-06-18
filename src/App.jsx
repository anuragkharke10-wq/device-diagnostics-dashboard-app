import { useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import HardwareMatrixGrid from './components/HardwareMatrixGrid'
import SensorStagingStage from './components/SensorStagingStage'
import DiagnosticTerminal from './components/DiagnosticTerminal'
import { useBatteryStatus } from './hooks/useBatteryStatus'
import { useMemoryStats } from './hooks/useMemoryStats'
import { useNetworkInfo } from './hooks/useNetworkInfo'
import { useDeviceMotion } from './hooks/useDeviceMotion'
import { usePeripherals } from './hooks/usePeripherals'
import { profileGpu, classifyGpu } from './lib/gpuProfiler'
import { buildSnapshot, downloadSnapshot } from './lib/snapshot'
import { logEvent } from './hooks/useDiagnosticLog'

export default function App() {
  const battery = useBatteryStatus()
  const mem = useMemoryStats()
  const net = useNetworkInfo()
  const motion = useDeviceMotion()
  const peripherals = usePeripherals()

  const [gpu, setGpu] = useState(null)
  const [networkTest, setNetworkTest] = useState(null)
  const [refreshRate, setRefreshRate] = useState(null)
  const booted = useRef(false)

  // One-shot GPU profile + boot log.
  useEffect(() => {
    if (booted.current) return
    booted.current = true
    const g = profileGpu()
    setGpu(g)
    logEvent('Diagnostic suite initialised', 'ok', 'system')
    logEvent(`Platform · ${navigator.platform} · ${navigator.hardwareConcurrency ?? '?'} cores`, 'info', 'system')
    if (g.supported) logEvent(`GPU · ${classifyGpu(g.renderer)}`, 'ok', 'gpu')
  }, [])

  // Measure display refresh rate from rAF frame deltas.
  useEffect(() => {
    let frames = 0
    let start = performance.now()
    let raf
    const loop = (t) => {
      frames++
      if (t - start >= 1000) {
        setRefreshRate(Math.round((frames * 1000) / (t - start)))
        frames = 0
        start = t
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const currentState = useCallback(
    () => ({
      refreshRate,
      battery: battery.supported
        ? { level: battery.level, charging: battery.charging, chargingTime: battery.chargingTime, dischargingTime: battery.dischargingTime }
        : { supported: false },
      memory: mem,
      network: net,
      networkTest,
      gpu,
      motion: motion.enabled ? { orientation: motion.orientation, accel: motion.accel } : { enabled: false },
      peripherals: {
        keyboardPresses: peripherals.keyboard.count,
        pointerType: peripherals.pointer.type,
        gamepads: peripherals.gamepads.length,
        audioInputs: peripherals.audio.inputs,
        audioOutputs: peripherals.audio.outputs,
        cameras: peripherals.audio.cams,
        bluetooth: peripherals.bluetooth,
      },
    }),
    [refreshRate, battery, mem, net, networkTest, gpu, motion, peripherals]
  )

  const handleDownload = useCallback(() => {
    const snap = buildSnapshot(currentState())
    const name = downloadSnapshot(snap)
    logEvent(`Blueprint exported · ${name}`, 'ok', 'system')
  }, [currentState])

  const handleRunTest = useCallback(() => {
    logEvent('━━ Comprehensive system test ━━', 'info', 'system')
    const s = currentState()
    logEvent(`CPU · ${s.memory.logicalCores ?? '?'} logical cores`, 'ok', 'cpu')
    logEvent(
      s.memory.heapSupported ? `Heap · ${Math.round((s.memory.usedHeap / s.memory.heapLimit) * 100)}% of limit` : 'Heap · API unavailable',
      s.memory.heapSupported ? 'ok' : 'warn',
      'memory'
    )
    logEvent(
      battery.supported ? `Battery · ${Math.round(battery.level * 100)}% ${battery.charging ? '(charging)' : ''}` : 'Battery · API unavailable',
      battery.supported ? 'ok' : 'warn',
      'battery'
    )
    logEvent(`Network · ${net.online ? (net.effectiveType?.toUpperCase() || 'online') : 'offline'}`, net.online ? 'ok' : 'crit', 'network')
    logEvent(gpu?.supported ? `GPU · ${classifyGpu(gpu.renderer)}` : 'GPU · unavailable', gpu?.supported ? 'ok' : 'crit', 'gpu')
    logEvent(`Display · ${refreshRate ?? '?'} Hz · ${window.screen.width}×${window.screen.height}`, 'ok', 'display')
    logEvent(
      `Peripherals · ${peripherals.audio.inputs ?? 0} mic / ${peripherals.audio.cams ?? 0} cam / ${peripherals.gamepads.length} pad`,
      'ok',
      'peripheral'
    )
    logEvent('━━ Test complete ━━', 'ok', 'system')
  }, [currentState, battery, net, gpu, refreshRate, peripherals])

  return (
    <div className="min-h-screen flex flex-col">
      <Header refreshRate={refreshRate} />
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-5 space-y-4">
        <SectionLabel n="01" title="Hardware Matrix" sub="compute · power · network · graphics" />
        <HardwareMatrixGrid battery={battery} mem={mem} net={net} gpu={gpu} onNetworkResult={setNetworkTest} />

        <SectionLabel n="02" title="Sensor Staging" sub="motion · peripherals · media loopback" />
        <SensorStagingStage motion={motion} peripherals={peripherals} />

        <SectionLabel n="03" title="Profile & Logs" sub="session telemetry · blueprint export" />
        <DiagnosticTerminal onRunTest={handleRunTest} onDownload={handleDownload} />
      </main>
      <footer className="relative z-10 border-t border-line py-4 text-center">
        <p className="data text-[11px] text-muted">
          All probing runs locally in your browser — no data is transmitted. React · Vite · Web APIs
        </p>
      </footer>
    </div>
  )
}

function SectionLabel({ n, title, sub }) {
  return (
    <div className="flex items-baseline gap-3 pt-2">
      <span className="data text-[11px] text-hud">{n}</span>
      <h2 className="text-[13px] font-semibold tracking-wide">{title}</h2>
      <span className="data text-[10.5px] text-muted hidden sm:inline">{sub}</span>
      <span className="flex-1 h-px bg-line" />
    </div>
  )
}
