/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        trainer: {
          chassis: '#1e2430',
          panel: '#283040',
          surface: '#181f2a',
          bezel: '#0f141d',
          gold: '#cba135',
          socket: '#11151c',
          ic: '#121214',
          accent: '#2563eb',
        }
      },
      fontFamily: {
        mono: ['Courier New', 'Consolas', 'Monaco', 'monospace'],
        display: ['Orbitron', 'Rajdhani', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
