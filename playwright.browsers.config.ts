import { defineConfig } from '@playwright/test'
import base from './playwright.config'

// Keep the default system Chromium path out of Firefox, WebKit and Edge.
const { launchOptions, ...use } = base.use ?? {}

export default defineConfig({
  ...base,
  use,
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', launchOptions } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'edge', use: { browserName: 'chromium', channel: 'msedge' } },
  ],
})
