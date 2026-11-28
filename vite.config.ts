import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite config: React + Tailwind CSS v4 (via the official Vite plugin).
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
