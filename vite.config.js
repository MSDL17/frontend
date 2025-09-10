import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Esto es necesario para que el hot-reload funcione dentro de Docker
    watch: {
      usePolling: true,
    }
  }
})