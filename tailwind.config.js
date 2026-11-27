/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        salesforce: {
          blue: '#0176D3',
          dark: '#014486',
          light: '#F3F3F3',
          cloud: '#00A1E0',
          navy: '#032D60'
        }
      }
    },
  },
  plugins: [],
}
