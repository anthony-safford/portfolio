import { defineConfig, devices } from '@playwright/test';

// Behaviour tests run the real shell in a browser, over the stand-in sheets in
// tests/behaviour. Unlike the visual tests they compare no pictures, so they run
// the same anywhere.
const viewport = { width: 1600, height: 900 };
const site = '--config tests/behaviour/astro.config.ts';

export default defineConfig({
  testDir: 'tests/behaviour',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4322', viewport },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport } },
  ],
  webServer: {
    command: `pnpm exec astro build ${site} && pnpm exec astro preview ${site} --host 127.0.0.1 --port 4322`,
    url: 'http://localhost:4322',
    // A server left running would serve an old build.
    reuseExistingServer: false,
  },
});
