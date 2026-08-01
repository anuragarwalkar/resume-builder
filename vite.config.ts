import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: [
      { find: /^node:util$/, replacement: path.resolve(__dirname, 'src/polyfills/util.ts') },
      { find: /^node:fs\/promises$/, replacement: path.resolve(__dirname, 'src/polyfills/empty.ts') },
      { find: /^node:fs$/, replacement: path.resolve(__dirname, 'src/polyfills/empty.ts') },
      { find: /^node:path$/, replacement: path.resolve(__dirname, 'src/polyfills/empty.ts') },
      { find: /^node:crypto$/, replacement: path.resolve(__dirname, 'src/polyfills/empty.ts') },
      { find: /^node:readline$/, replacement: path.resolve(__dirname, 'src/polyfills/empty.ts') },
      { find: /^node:child_process$/, replacement: path.resolve(__dirname, 'src/polyfills/empty.ts') },
      { find: /^node:stream$/, replacement: path.resolve(__dirname, 'src/polyfills/empty.ts') },
      { find: /^node:stream\/promises$/, replacement: path.resolve(__dirname, 'src/polyfills/empty.ts') },
    ],
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      workbox: {
        clientsClaim: true,
        skipWaiting: true,
      },
      manifest: {
        name: 'zapCV - Resume Builder',
        short_name: 'zapCV',
        description: 'Build a professional resume and portfolio in minutes.',
        theme_color: '#0f0f14',
        background_color: '#0f0f14',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      'Cross-Origin-Embedder-Policy': 'unsafe-none',
    },
  },
  preview: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      'Cross-Origin-Embedder-Policy': 'unsafe-none',
    },
  },
  build: {
    modulePreload: false,
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@react-pdf') || id.includes('react-pdf-html')) {
              return 'react-pdf';
            }
            if (id.includes('firebase')) {
              return 'firebase';
            }
            if (id.includes('framer-motion')) {
              return 'framer-motion';
            }
            if (id.includes('lucide-react')) {
              return 'lucide-react';
            }
            if (id.includes('react-quill-new')) {
              return 'react-quill';
            }
            if (id.includes('@langchain') || id.includes('langchain')) {
              return 'langchain';
            }
            return 'vendor'; // all other dependencies
          }
        }
      }
    }
  }
})
