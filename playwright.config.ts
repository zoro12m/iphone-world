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
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure', launchOptions, actionTimeout: 6_000, serviceWorkers: 'block' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } }, testIgnore: /(whole-shop|own-words|alerts|ledger)\.spec/ },
    { name: 'phone', use: { ...devices['iPhone 15'], defaultBrowserType: 'chromium', launchOptions }, testMatch: /(pages|order)\.spec/ },
    // These change the whole shop, so they wait for the others.
    { name: 'whole shop', use: { viewport: { width: 1440, height: 900 } }, testMatch: /whole-shop\.spec/, dependencies: ['desktop', 'phone'] },
    { name: 'own words', use: { viewport: { width: 1440, height: 900 } }, testMatch: /own-words\.spec/, dependencies: ['whole shop'] },
    // These hear every order of the shop, so they come last and one after the other.
    { name: 'alerts', use: { viewport: { width: 1440, height: 900 }, serviceWorkers: 'allow' }, testMatch: /alerts\.spec/, dependencies: ['own words'] },
    // There is one ledger, so these come after each other too.
    { name: 'ledger', use: { viewport: { width: 1440, height: 900 } }, testMatch: /ledger\.spec/, dependencies: ['alerts'] },
  ],
  webServer: [
    { command: 'node tests/support/gateway.mjs', port: 54420, reuseExistingServer: true },
    { command: `npm run build:local && ASTRO_PREVIEW_BACKGROUND=0 npx astro preview --port ${port} --host 127.0.0.1`, port, reuseExistingServer: true, timeout: 60_000 },
  ],
});
