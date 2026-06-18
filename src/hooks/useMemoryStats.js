import { useEffect, useRef, useState } from 'react'

// High-frequency poll of the JS heap (performance.memory, Chromium-only)
// plus static CPU/memory facts from navigator. Polled on an interval
// because the heap has no change event to bind to.
export function useMemoryStats(intervalMs = 1500) {
  const [state, setState] = useState(() => snapshot())
  const timer = useRef(null)

  useEffect(() => {
    const tick = () => setState(snapshot())
    tick()
    timer.current = setInterval(tick, intervalMs)
    return () => clearInterval(timer.current)
  }, [intervalMs])

  return state
}

function snapshot() {
  const mem = performance.memory
  return {
    heapSupported: !!mem,
    usedHeap: mem ? mem.usedJSHeapSize : null,
    totalHeap: mem ? mem.totalJSHeapSize : null,
    heapLimit: mem ? mem.jsHeapSizeLimit : null,
    logicalCores: navigator.hardwareConcurrency ?? null,
    deviceMemoryGB: navigator.deviceMemory ?? null,
  }
}
