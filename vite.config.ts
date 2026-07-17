import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ['html2pdf.js'],
  },
  server: {
    headers: {
      // Allow Firebase Auth popup to communicate back to the opener window
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
  },
})
