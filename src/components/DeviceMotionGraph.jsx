import { useEffect, useRef } from 'react'
import Panel, { Row } from './Panel'
import StatusBadge from './StatusBadge'

// <DeviceMotionGraph /> — plots gyroscope X/Y/Z axes from the
// DeviceOrientation buffer on a live, self-clearing oscilloscope canvas.
export default function DeviceMotionGraph({ motion }) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const { supported, enabled, orientation, accel, buffer, enable, disable, needsPermission, permission } = motion

  useEffect(() => {
    if (!enabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const axes = [
      { key: 'x', color: '#38BDF8' },
      { key: 'y', color: '#4ADE80' },
      { key: 'z', color: '#A78BFA' },
    ]

    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const W = rect.width
      const H = rect.height
      ctx.clearRect(0, 0, W, H)

      // midline + grid
      ctx.strokeStyle = '#1E2733'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, H / 2)
      ctx.lineTo(W, H / 2)
      ctx.stroke()

      const data = buffer.current
      if (data.length > 1) {
        const range = 180 // orientation degrees mapped to half-height
        axes.forEach(({ key, color }) => {
          ctx.strokeStyle = color
          ctx.lineWidth = 1.5
          ctx.beginPath()
          data.forEach((s, i) => {
            const x = (i / (data.length - 1)) * W
            const y = H / 2 - (s[key] / range) * (H / 2)
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
          })
          ctx.stroke()
        })
      }
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [enabled, buffer])

  return (
    <Panel
      label="Sensor Motion Graph"
      code="<DeviceMotionGraph/>"
      status={
        <StatusBadge
          level={!supported ? 'crit' : enabled ? 'hud' : 'idle'}
          label={!supported ? 'NO SENSOR' : enabled ? 'STREAMING' : 'STANDBY'}
        />
      }
    >
      {!supported ? (
        <p className="text-[12px] text-muted py-6 text-center">
          DeviceOrientation API isn't available — this is normal on desktops without motion hardware.
        </p>
      ) : (
        <>
          <div className="relative h-32 rounded-md border border-line bg-bg/60 overflow-hidden">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
            {!enabled && (
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={enable}
                  className="rounded-md border border-hud/30 bg-hud/10 px-4 py-2 text-[12px] font-medium text-hud hover:bg-hud/20"
                >
                  {needsPermission ? 'Grant motion access' : 'Arm sensors'}
                </button>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center gap-4 text-[11px]">
            <Legend color="#38BDF8" label="γ / X" />
            <Legend color="#4ADE80" label="β / Y" />
            <Legend color="#A78BFA" label="α / Z" />
          </div>

          <div className="grid grid-cols-3 gap-x-4 mt-2">
            <Row k="α" v={fmt(orientation.alpha)} tone="signal" />
            <Row k="β" v={fmt(orientation.beta)} tone="ok" />
            <Row k="γ" v={fmt(orientation.gamma)} tone="hud" />
          </div>
          <div className="grid grid-cols-3 gap-x-4">
            <Row k="accel x" v={fmt(accel.x, 'm/s²')} />
            <Row k="accel y" v={fmt(accel.y, 'm/s²')} />
            <Row k="accel z" v={fmt(accel.z, 'm/s²')} />
          </div>

          {enabled && permission === 'granted' && (
            <button onClick={disable} className="mt-3 w-full rounded-md border border-line py-1.5 text-[11px] text-muted hover:text-ink">
              Disarm sensors
            </button>
          )}
        </>
      )}
    </Panel>
  )
}

function Legend({ color, label }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-0.5 w-3.5" style={{ background: color }} />
      <span className="data text-muted">{label}</span>
    </span>
  )
}

function fmt(v, unit = '°') {
  if (v == null) return '—'
  return `${v.toFixed(1)}${unit}`
}
