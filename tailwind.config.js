/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fiori: {
          blue: '#0a6ed1', // SAP Blue
          dark: '#354a5f', // SAP Shell Dark
          light: '#f7f7f7', // Background
          text: '#32363a', // Standard Text
        }
      }
    },
  },
  plugins: [],
}
