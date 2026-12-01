import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // Keep your existing framework plugins
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})