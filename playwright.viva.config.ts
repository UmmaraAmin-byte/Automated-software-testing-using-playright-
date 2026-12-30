import { defineConfig } from '@playwright/test'

import base from './playwright.config'

/**
 * Viva configuration: runs only the 8 commented tests in ./viva.
 *   npx playwright test -c playwright.viva.config.ts
 * Browser tests run in Chromium; the API test runs in the "api" project (no browser).
 */
const project = (name: string) => base.projects!.find((p) => p.name === name)!

export default defineConfig({
  ...base,
  testDir: './viva',
  outputDir: './test-results-viva',
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-viva' }]],
  projects: [
    project('setup'),
    { ...project('chromium'), testIgnore: /\.api\.spec\.ts/ },
    { ...project('api'), testMatch: /\.api\.spec\.ts/ },
  ],
})
