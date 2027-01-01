import react from '@astrojs/react'
import { defineConfig, envField } from 'astro/config'

export default defineConfig({
  site: 'https://crivac.com',
  build: { format: 'file' },
  integrations: [react()],
  env: {
    schema: {
      PUBLIC_WEB3FORMS_KEY: envField.string({ context: 'client', access: 'public', length: 36 }),
    },
  },
  vite: {
    resolve: {
      alias: {
        '@': import.meta.dirname,
      },
    },
  },
})
