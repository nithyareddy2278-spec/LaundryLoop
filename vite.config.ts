import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Poll for file changes rather than reacting to iCloud file-provider events.
      usePolling: true,
      interval: 300,
      ignored: ['**/node_modules.icloud-backup/**', '**/node_modules.local-stage/**'],
    },
  },
})
