import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Browser talks to Vite (5173); Vite forwards /api to Spring Boot (8080).
    // Same origin => no CORS problems and the refresh-token cookie works.
    proxy: { '/api': 'http://localhost:8080' },
  },
})
