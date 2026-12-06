import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Fixed port: the backend only accepts requests from http://localhost:5173 (CLIENT_ORIGIN)
  server: { port: 5173, strictPort: true },
})
