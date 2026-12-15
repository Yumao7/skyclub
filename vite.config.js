import { defineConfig } from 'vite'
import { community } from './server/community.js'

function mount(server) {
  server.middlewares.use(community(process.env.SKYCLUB_DATA))
}
export default defineConfig({
  base: './',
  plugins: [{ name: 'skyclub-community', configureServer: mount, configurePreviewServer: mount }],
  server: { port: 8765, open: true },
  preview: { port: 8766, open: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 1000 },
})
