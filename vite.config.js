import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Algunes xarxes fan fallar Chrome en connectar amb APIs que van darrere de
// Cloudflare (errors ERR_ECH_FALLBACK_CERTIFICATE_INVALID o
// ERR_QUIC_PROTOCOL_ERROR → "Failed to fetch" / imatges trencades).
// Per evitar-ho, el servidor de Vite fa de pont: el navegador crida /api/...
// i és Node qui parla amb l'API real.
const proxy = {
  '/api/chuck': {
    target: 'https://api.chucknorris.io',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/chuck/, ''),
  },
  '/api/memes': {
    target: 'https://api.memegen.link',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/memes/, ''),
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy },
})
