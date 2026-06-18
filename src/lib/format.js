export function fmtBytes(n) {
  if (n == null) return '—'
  if (n === 0) return '0 B'
  const u = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(n) / Math.log(1024))
  return `${(n / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${u[i]}`
}

export function fmtTime(seconds) {
  if (seconds == null || !isFinite(seconds)) return '—'
  if (seconds === 0) return '0s'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${Math.round(seconds)}s`
}

export function fmtMs(ms) {
  if (ms == null) return '—'
  return `${Math.round(ms)} ms`
}
