import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const PRODUCTION_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzDMKjMowjTPOpqvvPIiv7YjWNrCs-orCgUhRKlnD7iutv8zif7GcyUFYrVPlrZ8_51pQ/exec'
  const OUTDATED_SCRIPT_ID = 'AKfycbzI6_SvtCBzrCdw-rzTZue6imaiaUjRLVh8Oawpd3lXsEhm_9VNpt_hhq3o6sawGWYX-A'

  // Ensure production URL is used and outdated deployment ID is replaced
  const rawScriptUrl = process.env.VITE_GOOGLE_SCRIPT_URL || env.VITE_GOOGLE_SCRIPT_URL || PRODUCTION_SCRIPT_URL
  const scriptUrl = rawScriptUrl.includes(OUTDATED_SCRIPT_ID) ? PRODUCTION_SCRIPT_URL : rawScriptUrl

  const apiKey = process.env.VITE_GOOGLE_API_KEY || env.VITE_GOOGLE_API_KEY || 'gpbc_9a674b91852f45d385e577f9b3b7a345'

  return {
    plugins: [react()],
    define: {
      'import.meta.env.VITE_GOOGLE_SCRIPT_URL': JSON.stringify(scriptUrl),
      'import.meta.env.VITE_GOOGLE_API_KEY': JSON.stringify(apiKey),
    },
    server: {
      host: '0.0.0.0',
      port: 3005,
      allowedHosts: [
        '.trycloudflare.com'
      ]
    }
  }
})

