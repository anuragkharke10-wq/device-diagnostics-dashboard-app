// Collates a full diagnostic snapshot from a state bag and offers it
// as a timestamped, downloadable JSON "blueprint" file. No backend —
// the snapshot is assembled in memory and written via a Blob URL.

export function buildSnapshot(state) {
  return {
    meta: {
      tool: 'Local Device Feature Diagnostics Dashboard',
      generatedAt: new Date().toISOString(),
      epoch: Date.now(),
      schema: '1.0.0',
    },
    platform: {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      languages: navigator.languages,
      online: navigator.onLine,
      cookiesEnabled: navigator.cookieEnabled,
      logicalCores: navigator.hardwareConcurrency ?? null,
      deviceMemoryGB: navigator.deviceMemory ?? null,
      touchPoints: navigator.maxTouchPoints ?? 0,
      viewport: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio },
      screen: {
        w: window.screen.width,
        h: window.screen.height,
        colorDepth: window.screen.colorDepth,
        refreshHint: state?.refreshRate ?? null,
      },
    },
    battery: state?.battery ?? null,
    memory: state?.memory ?? null,
    network: state?.network ?? null,
    networkTest: state?.networkTest ?? null,
    gpu: state?.gpu ?? null,
    motion: state?.motion ?? null,
    peripherals: state?.peripherals ?? null,
    media: state?.media ?? null,
  }
}

export function downloadSnapshot(snapshot) {
  const stamp = new Date()
    .toISOString()
    .replace(/[:.]/g, '-')
    .slice(0, 19)
  const filename = `device-diagnostic-${stamp}.json`
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  return filename
}
