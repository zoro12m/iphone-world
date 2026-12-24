import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests against the production build and a local database.
 *   npm run test:e2e   (resets the local database first, because the tests really buy the stock)
 * Set CHROMIUM_PATH to use a browser that is already installed.
 */
const launchOptions = { executablePath: process.env.CHROMIUM_PATH };
const port = 4400;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 25_000,
  expect: { timeout: 6_000 },
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure', launchOptions, actionTimeout: 6_000 },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } }, testIgnore: /empty\.spec/ },
    { name: 'phone', use: { ...devices['iPhone 15'], defaultBrowserType: 'chromium', launchOptions }, testMatch: /(pages|order)\.spec/ },
    // Takes every product off the shelf, so it waits for the others.
    { name: 'empty shop', use: { viewport: { width: 1440, height: 900 } }, testMatch: /empty\.spec/, dependencies: ['desktop', 'phone'] },
  ],
  webServer: [
    { command: 'node tests/support/gateway.mjs', port: 54420, reuseExistingServer: true },
    { command: `npm run build:local && ASTRO_PREVIEW_BACKGROUND=0 npx astro preview --port ${port} --host 127.0.0.1`, port, reuseExistingServer: true, timeout: 60_000 },
  ],
});
