/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        health: {
          red: '#ef4444',
          green: '#10b981',
          blue: '#3b82f6',
          yellow: '#f59e0b',
          orange: '#f97316',
          purple: '#8b5cf6',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
      },
      fontFamily: {
        'health': ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
