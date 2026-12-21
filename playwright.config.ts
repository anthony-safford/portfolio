import { defineConfig, devices } from '@playwright/test';

// Visual tests compare screenshots with baselines kept in the repo. Baselines
// are made only in CI, inside the pinned Playwright image, so every browser
// renders the same way each time (tools/visual/update.ts enforces this).
export default defineConfig({
  testDir: 'tests/visual',
  snapshotPathTemplate: '{testDir}/__snapshots__/{projectName}/{testFilePath}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  expect: {
    toHaveScreenshot: {
      // Starting tolerance. Real values come from measured parity per browser
      // once the first sheet is ported (spec: tools/pipeline, visual harness).
      maxDiffPixelRatio: 0.002,
      animations: 'disabled',
    },
  },
  use: {
    baseURL: 'http://localhost:4321',
    viewport: { width: 1600, height: 900 },
    reducedMotion: 'reduce',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1600, height: 900 } },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1600, height: 900 } },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], viewport: { width: 1600, height: 900 } },
    },
  ],
  webServer: {
    command: 'pnpm preview --host 127.0.0.1',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env['CI'],
  },
});
