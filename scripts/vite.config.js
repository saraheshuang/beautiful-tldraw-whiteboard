import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  root: 'harness',
  optimizeDeps: {
    include: ['tldraw', 'react', 'react-dom'],
  },
  server: {
    port: 5173,
  },
})
