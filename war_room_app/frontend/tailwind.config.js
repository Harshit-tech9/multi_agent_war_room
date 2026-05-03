/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#08080D',
        surface: '#0F0F1A',
        surfaceHigh: '#161625',
        border: '#1E1E35',
        borderHigh: '#2A2A4A',
        textPrimary: '#E8E8FF',
        textSecondary: '#8888AA',
        commander: '#FFD700',
        analyst: '#00FFFF',
        creative: '#FF69B4',
        critic: '#FF4444',
        executor: '#00FF88',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          from: { boxShadow: '0 0 5px currentColor, 0 0 10px currentColor' },
          to: { boxShadow: '0 0 10px currentColor, 0 0 25px currentColor, 0 0 40px currentColor' },
        },
      },
      backgroundImage: {
        'grid-pattern': `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
}
