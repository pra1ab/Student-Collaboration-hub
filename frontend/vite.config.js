import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // sockjs-client (and deps) expect Node's `global`; not defined in browser
    global: 'globalThis',
  },
})
