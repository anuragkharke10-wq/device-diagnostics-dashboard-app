import Panel, { Row } from './Panel'
import StatusBadge from './StatusBadge'

// <InputPeripheralTracker /> — live node indicators for connected input
// hardware: keyboard, pointer, gamepads, audio I/O, and Web Bluetooth.
export default function InputPeripheralTracker({ peripherals }) {
  const { keyboard, pointer, gamepads, audio, bluetooth } = peripherals
  const padActive = gamepads.length > 0

  return (
    <Panel
      label="Input Peripheral Tracker"
      code="<InputPeripheralTracker/>"
      status={<StatusBadge level="hud" label="LISTENING" />}
    >
      <div className="grid grid-cols-2 gap-2.5">
        <Node label="Keyboard" active={keyboard.count > 0} detail={keyboard.lastKey ? `${keyboard.code}` : 'no input yet'} />
        <Node label="Pointer" active={pointer.buttons > 0} detail={`${pointer.x},${pointer.y} · ${pointer.type || 'mouse'}`} />
        <Node label="Gamepad" active={padActive} detail={padActive ? `${gamepads.length} connected` : 'none'} />
        <Node label="Bluetooth" active={bluetooth} detail={bluetooth ? 'API present' : 'unsupported'} />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-x-4">
        <Row k="Audio in" v={audio.inputs ?? '—'} tone="hud" />
        <Row k="Audio out" v={audio.outputs ?? '—'} />
        <Row k="Cameras" v={audio.cams ?? '—'} />
      </div>

      <div className="mt-3 rounded-md border border-line bg-bg/50 p-2.5">
        <Row k="Last key" v={keyboard.lastKey ? `${keyboard.lastKey}` : '—'} tone="hud" />
        <Row k="Keys pressed" v={keyboard.count} />
        {padActive && gamepads.map((g) => (
          <Row key={g.index} k={`Pad ${g.index}`} v={`${g.buttons} btn · ${g.axes.length} axes`} tone="signal" />
        ))}
      </div>

      <p className="mt-2.5 text-[11px] text-muted leading-snug">
        Type, move the pointer, or connect a controller — nodes light up on activity.
      </p>
    </Panel>
  )
}

function Node({ label, active, detail }) {
  return (
    <div className={`rounded-md border p-2.5 transition ${active ? 'border-ok/40 bg-ok/5' : 'border-line bg-bg/40'}`}>
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-ok animate-blip' : 'bg-muted'}`} />
        <span className="text-[12px] text-ink">{label}</span>
      </div>
      <div className="data text-[10.5px] text-muted mt-1 truncate">{detail}</div>
    </div>
  )
}
