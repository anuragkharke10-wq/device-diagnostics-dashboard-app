# Local Device Feature Diagnostics Dashboard

A frontend-only **ReactJS** application that turns standard browser Web APIs into a real-time hardware diagnostics and profiling suite. It probes the local machine — battery, CPU/memory, GPU, network, motion sensors, peripherals, camera and microphone — and reports everything as live telemetry with a session log and a downloadable JSON report.

**No backend. No database. No data leaves the browser.** All state lives in memory; the session log persists to `localStorage`.

> Live demo: _add your Vercel/Netlify link here_
> Repository: _add your GitHub link here_

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | React 18 (functional components + Hooks) |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| State | React state + a module-level pub/sub log store |
| Persistence | `localStorage` (no-database telemetry) |
| Data sources | Battery Status, Network Information, WebGL, DeviceOrientation/Motion, Gamepad, MediaDevices (`getUserMedia`, `enumerateDevices`), `performance.memory`, Performance API |

No backend was needed, so no mock API service is used — the device's own browser APIs are the live data source. (`JSONPlaceholder`/`DummyJSON` would be the fallback for problem statements that lack real data.)

---

## Features

- **Processor & Battery card** — battery charge with charge/depletion estimates (event-driven via Battery Status API), logical cores, device memory, and live JS heap usage.
- **Network Pipeline Telemetry** — live link class (4G/Wi-Fi), downlink/RTT estimates, plus an interactive probe that times real requests to measure round-trip time, jitter, packet loss and throughput, with a sparkline.
- **GPU Performance Profiler** — initialises a hidden WebGL context and reads the unmasked vendor/renderer (`WEBGL_debug_renderer_info`) plus capability limits.
- **Device Motion Graph** — gyroscope/accelerometer (α/β/γ) plotted on a live oscilloscope canvas; handles the iOS permission gate.
- **Input Peripheral Tracker** — live node indicators for keyboard, pointer, gamepads (Gamepad API), audio in/out + camera counts, and Web Bluetooth availability.
- **Media Loopback Diagnostician** — opens a local camera + mic sandbox via `getUserMedia`, measures webcam frame rate, and maps mic frequency power to a live spectrum.
- **Diagnostic Terminal** — chronological, read-only event log (persisted to `localStorage`) with three commands: *Run comprehensive system test*, *Clear data caches*, and *Download diagnostic blueprint* (timestamped JSON export).

Every panel degrades gracefully: where a browser doesn't expose an API (e.g. Battery on Safari/Firefox, `performance.memory` outside Chromium), the panel says so instead of breaking.

---

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

Open the printed local URL (default `http://localhost:5173`).
Camera/mic and motion sensors require a secure context — `localhost` and any `https://` deploy both qualify.

---

## Project structure

```
src/
├── App.jsx                 # Root: lifts shared state, run-test + export logic
├── main.jsx                # React entry
├── index.css               # Tailwind layers + base theme
├── hooks/                  # One concern per hook
│   ├── useBatteryStatus.js
│   ├── useMemoryStats.js
│   ├── useNetworkInfo.js
│   ├── useDeviceMotion.js
│   ├── usePeripherals.js
│   └── useDiagnosticLog.js # pub/sub log store + localStorage
├── lib/                    # Pure logic, no React
│   ├── gpuProfiler.js
│   ├── networkPing.js
│   ├── snapshot.js
│   └── format.js
└── components/
    ├── HardwareMatrixGrid.jsx
    │   ├── ProcessorBatteryCard.jsx
    │   ├── NetworkPipelineTelemetry.jsx
    │   └── GpuProfilerCard.jsx
    ├── SensorStagingStage.jsx
    │   ├── DeviceMotionGraph.jsx
    │   ├── InputPeripheralTracker.jsx
    │   └── MediaLoopback.jsx
    ├── DiagnosticTerminal.jsx
    ├── Header.jsx
    └── Panel.jsx / StatusBadge.jsx / Meter.jsx   # UI primitives
```

---

## Deployment

### Vercel (recommended)
1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Framework preset: **Vite**. Build command `npm run build`, output `dist`. Deploy.
`vercel.json` is included for SPA routing.

### Netlify
- Build command `npm run build`, publish directory `dist`.

### GitHub Pages
- The Vite `base` is set to `'./'`, so relative asset paths work under a project subpath.
- Run `npm run build` and publish the `dist` folder (e.g. via the `gh-pages` package or an Actions workflow).

---

## Browser support notes

| API | Best support |
| --- | --- |
| Battery Status | Chromium desktop/Android |
| `performance.memory` | Chromium only |
| Network Information | Chromium |
| WebGL profiling | All modern browsers (renderer may be masked) |
| DeviceOrientation/Motion | Mobile devices; iOS needs a permission tap |
| `getUserMedia` | All modern browsers, secure context only |

For the fullest reading, open the live demo in **Chrome on a phone**.

---

## License

Built for academic evaluation (React JS, Semester II). Free to reuse.
