// Measures real round-trip time, jitter and throughput by firing
// cache-busted requests at a target and timing them with the
// Performance API. Defaults to a same-origin asset so it works on
// any deploy without CORS headaches; the favicon is tiny and always
// present in the build output.

const DEFAULT_TARGET = './favicon.svg'

function now() {
  return performance.now()
}

// Fire `samples` sequential requests and record each round-trip.
export async function runPingMatrix(target = DEFAULT_TARGET, samples = 8) {
  const rtts = []
  for (let i = 0; i < samples; i++) {
    const url = `${target}?_=${Date.now()}-${i}`
    const t0 = now()
    try {
      await fetch(url, { cache: 'no-store', mode: 'cors' })
      rtts.push(now() - t0)
    } catch {
      // A failed probe still tells us the link is unstable.
      rtts.push(null)
    }
    // Small spacing so we measure discrete trips, not a burst.
    await sleep(40)
  }

  const ok = rtts.filter((v) => v != null)
  if (ok.length === 0) {
    return { ok: false, samples: rtts.length, reason: 'All probes failed' }
  }

  const min = Math.min(...ok)
  const max = Math.max(...ok)
  const avg = ok.reduce((a, b) => a + b, 0) / ok.length
  // Jitter = mean absolute deviation between consecutive samples.
  let jitter = 0
  for (let i = 1; i < ok.length; i++) jitter += Math.abs(ok[i] - ok[i - 1])
  jitter = ok.length > 1 ? jitter / (ok.length - 1) : 0

  return {
    ok: true,
    samples: rtts.length,
    received: ok.length,
    loss: ((rtts.length - ok.length) / rtts.length) * 100,
    minRtt: round(min),
    avgRtt: round(avg),
    maxRtt: round(max),
    jitter: round(jitter),
    series: rtts.map((v) => (v == null ? null : round(v))),
  }
}

// Estimate downlink throughput by timing a sized transfer.
export async function estimateThroughput(target = DEFAULT_TARGET) {
  const url = `${target}?_thr=${Date.now()}`
  const t0 = now()
  try {
    const res = await fetch(url, { cache: 'no-store' })
    const buf = await res.arrayBuffer()
    const seconds = (now() - t0) / 1000
    const bits = buf.byteLength * 8
    const mbps = bits / 1e6 / Math.max(seconds, 0.0001)
    return { ok: true, bytes: buf.byteLength, seconds: round(seconds, 4), mbps: round(mbps) }
  } catch {
    return { ok: false }
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}
function round(n, p = 2) {
  return Math.round(n * 10 ** p) / 10 ** p
}
