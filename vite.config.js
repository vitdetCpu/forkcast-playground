import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' so the built app works from any path, e.g. /preview/<id>/ on the game server.
export default defineConfig({
  base: './',
  plugins: [react()],
})
