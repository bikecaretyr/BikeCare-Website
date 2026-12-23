import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // The visitor chooses when to take a new version, so a half-filled form is never lost
      registerType: 'prompt',
      manifest: {
        name: 'Balaji Motors Bike Care',
        short_name: 'Balaji Motors',
        description: 'Workshop management for Balaji Motors Bike Care',
        theme_color: '#090b10',
        background_color: '#090b10',
        display: 'standalone',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // Only the app's own files are cached. Data always comes from the server
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallbackDenylist: [/^\/api\//, /^\/health/],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: './src/test/setup.ts',
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    proxy: { '/api': 'http://localhost:5000', '/health': 'http://localhost:5000' },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Vite's own default now drops older phones, and customers book from them
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
  },
})
