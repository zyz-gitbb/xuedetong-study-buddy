import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    // Inline tiny KaTeX_Size1..4 woff2 operator fonts (~4-5KB) so ∮, ∫, ∑ render in 0ms with no font flash
    assetsInlineLimit: 8192,
  },
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
  },
})
