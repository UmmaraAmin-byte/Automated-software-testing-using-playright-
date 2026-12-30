import { defineConfig, devices } from '@playwright/test'

/**
 * UpLinq Playwright configuration.
 *
 * - BASE_URL: the React app (Vite dev server, which proxies /api to FastAPI).
 * - API_URL: the FastAPI backend, used by the API project and by fixtures that set up data.
 * - Evidence: every test keeps a screenshot and a video; failures also keep a trace.
 * - Reports: HTML report (playwright-report/), JUnit XML and JSON for CI and the lab report.
 */
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:5173'
const API_URL = process.env.API_URL ?? 'http://localhost:8000'
// Folder of the UpLinq application checkout, used only when START_SERVERS is set.
const APP_DIR = process.env.UPLINQ_DIR ?? '..'

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' },
  },
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}-{platform}{ext}',
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: BASE_URL,
    screenshot: 'on',
    video: 'on',
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  metadata: { app: 'UpLinq', apiUrl: API_URL },

  projects: [
    // 1. Authentication setup: saves one signed-in session per role.
    { name: 'setup', testMatch: /auth\.setup\.ts/, testDir: './fixtures' },

    // 2. Cross-browser projects: the same UI suite on the three browser engines.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } },
      dependencies: ['setup'],
      testIgnore: [/12-api/, /14-responsive/],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1366, height: 900 } },
      dependencies: ['setup'],
      testIgnore: [/12-api/, /14-responsive/, /13-visual/, /16-ai-generated/, /15-codegen/],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], viewport: { width: 1366, height: 900 } },
      dependencies: ['setup'],
      testIgnore: [/12-api/, /14-responsive/, /13-visual/, /16-ai-generated/, /15-codegen/],
    },

    // 3. Responsive design projects: phone and tablet viewports.
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
      dependencies: ['setup'],
      testMatch: /14-responsive\/.*\.spec\.ts/,
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 14'] },
      dependencies: ['setup'],
      testMatch: /14-responsive\/.*\.spec\.ts/,
    },
    {
      name: 'tablet',
      use: { ...devices['iPad (gen 7)'] },
      dependencies: ['setup'],
      testMatch: /14-responsive\/.*\.spec\.ts/,
    },

    // 4. API testing: no browser, talks to FastAPI directly.
    {
      name: 'api',
      testMatch: /12-api\/.*\.spec\.ts/,
      use: { baseURL: API_URL, screenshot: 'off', video: 'off' },
    },
  ],

  // Starts the app when it is not already running (CI). Locally, running servers are reused.
  webServer: process.env.START_SERVERS
    ? [
        {
          command: `cd ${APP_DIR}/backend && .venv/bin/python -m uvicorn app.main:app --port 8000`,
          url: `${API_URL}/api/health`,
          reuseExistingServer: true,
          timeout: 180_000,
        },
        {
          command: `cd ${APP_DIR}/frontend && npx vite --port 5173 --strictPort`,
          url: BASE_URL,
          reuseExistingServer: true,
          timeout: 120_000,
        },
      ]
    : undefined,
})
