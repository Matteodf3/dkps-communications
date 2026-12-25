import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: new URL(process.env.SITE_URL || 'https://matteodf3.github.io/dkps-communications/').pathname,
  plugins: [react()],
})
