import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:8788' },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:8788',
    reuseExistingServer: false,
  },
})
