import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Skeleton is installed at the repository root; share the frontend React instance.
  resolve: { dedupe: ['react', 'react-dom'] },
  plugins: [react(), tailwindcss()],
})
