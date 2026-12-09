import { defineConfig } from 'vite'

export default defineConfig({
  // Unknown paths such as /files/ belong to upstream services.
  appType: 'mpa',
})
