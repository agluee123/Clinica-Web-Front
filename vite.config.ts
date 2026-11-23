import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5259',
        changeOrigin: true,
        secure: false,
      },
      '/swagger': {
        target: 'http://localhost:5259',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  build: {
    outDir: '../Clinica.Back/Clinica.Web/wwwroot/app',
    emptyOutDir: true,
  }
})
