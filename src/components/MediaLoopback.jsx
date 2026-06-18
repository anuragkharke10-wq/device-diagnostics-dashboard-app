import { useEffect, useRef, useState } from 'react'
import Panel from './Panel'
import StatusBadge from './StatusBadge'
import { logEvent } from '../hooks/useDiagnosticLog'

// Media & Audio-Visual Loopback Diagnostician — opens a local sandbox via
// getUserMedia, measures incoming webcam frame rate, and maps microphone
// frequency power into a live bar spectrum. Nothing leaves the device.
export default function MediaLoopback() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const audioCtxRef = useRef(null)
  const rafRef = useRef(null)
  const [active, setActive] = useState(false)
  const [fps, setFps] = useState(0)
  const [level, setLevel] = useState(0)
  const [error, setError] = useState(null)

  async function start() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
      setupAudio(stream)
      setupFrameCounter()
      setActive(true)
      logEvent('Media loopback opened (webcam + mic)', 'ok', 'media')
    } catch (err) {
      setError(err.name === 'NotAllowedError' ? 'Permission denied' : err.message)
      logEvent(`Media access failed: ${err.name}`, 'crit', 'media')
    }
  }

  function setupAudio(stream) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    const ctx = new AudioCtx()
    audioCtxRef.current = ctx
    const source = ctx.createMediaStreamSource(stream)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 64
    source.connect(analyser)
    const bins = new Uint8Array(analyser.frequencyBinCount)
    const canvas = canvasRef.current
    const c = canvas?.getContext('2d')

    const loop = () => {
      analyser.getByteFrequencyData(bins)
      const avg = bins.reduce((a, b) => a + b, 0) / bins.length
      setLevel(Math.round((avg / 255) * 100))
      if (c && canvas) {
        const rect = canvas.getBoundingClientRect()
        canvas.width = rect.width
        canvas.height = rect.height
        c.clearRect(0, 0, canvas.width, canvas.height)
        const bw = canvas.width / bins.length
        bins.forEach((v, i) => {
          const h = (v / 255) * canvas.height
          c.fillStyle = '#38BDF8'
          c.fillRect(i * bw, canvas.height - h, bw - 1.5, h)
        })
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    loop()
  }

  function setupFrameCounter() {
    const video = videoRef.current
    if (!video || !('requestVideoFrameCallback' in video)) return
    let last = performance.now()
    let frames = 0
    const onFrame = (now) => {
      frames++
      if (now - last >= 1000) {
        setFps(frames)
        frames = 0
        last = now
      }
      if (streamRef.current) video.requestVideoFrameCallback(onFrame)
    }
    video.requestVideoFrameCallback(onFrame)
  }

  function stop() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    cancelAnimationFrame(rafRef.current)
    audioCtxRef.current?.close().catch(() => {})
    setActive(false)
    setFps(0)
    setLevel(0)
    logEvent('Media loopback closed', 'info', 'media')
  }

  useEffect(() => () => stop(), [])

  return (
    <Panel
      label="Media Loopback Diagnostician"
      code="getUserMedia"
      status={<StatusBadge level={active ? 'hud' : error ? 'crit' : 'idle'} label={active ? 'LIVE' : error ? 'BLOCKED' : 'CLOSED'} />}
    >
      <div className="relative aspect-video rounded-md border border-line bg-bg/60 overflow-hidden">
        <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
        {!active && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <button
              onClick={start}
              className="rounded-md border border-hud/30 bg-hud/10 px-4 py-2 text-[12px] font-medium text-hud hover:bg-hud/20"
            >
              Open camera + mic sandbox
            </button>
            {error && <span className="text-[11px] text-crit">{error}</span>}
          </div>
        )}
        {active && (
          <div className="absolute top-2 left-2 rounded bg-bg/80 px-2 py-1 data text-[11px] text-ok">
            {fps > 0 ? `${fps} fps` : 'measuring…'}
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px] text-muted mb-1">
          <span>Mic input spectrum</span>
          <span className="data text-hud">{level}%</span>
        </div>
        <canvas ref={canvasRef} className="h-12 w-full rounded bg-bg/50 border border-line" />
      </div>

      {active && (
        <button onClick={stop} className="mt-3 w-full rounded-md border border-line py-1.5 text-[11px] text-muted hover:text-ink">
          Close sandbox
        </button>
      )}
    </Panel>
  )
}
