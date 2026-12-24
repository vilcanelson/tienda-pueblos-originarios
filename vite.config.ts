import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // rutas relativas: funciona con cualquier nombre de repositorio
  base: mode === "pages" ? "./" : "/",
  plugins: [react(), tailwindcss()],
  server: { proxy: { "/api": "http://localhost:3000" } }
}))
