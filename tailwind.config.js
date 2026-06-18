/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0E14',
        panel: '#11161F',
        'panel-hi': '#161D29',
        line: '#1E2733',
        'line-hi': '#2A3645',
        ink: '#C9D4E0',
        muted: '#6B7A8D',
        hud: '#38BDF8',
        ok: '#4ADE80',
        warn: '#FBBF24',
        crit: '#F87171',
        signal: '#A78BFA',
      },
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(56,189,248,0.15), 0 0 24px -8px rgba(56,189,248,0.35)',
      },
      keyframes: {
        sweep: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        blip: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
      animation: {
        sweep: 'sweep 2.2s linear infinite',
        blip: 'blip 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
