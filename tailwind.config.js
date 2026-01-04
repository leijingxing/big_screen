/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#050510',
          blue: '#00f3ff',
          pink: '#ff00ff',
          green: '#00ff9d',
          dark: 'rgba(0, 10, 30, 0.8)'
        }
      },
      fontFamily: {
        mono: ['"Courier New"', 'monospace'],
      }
    },
  },
  plugins: [],
}
