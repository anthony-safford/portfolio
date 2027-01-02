import { defineConfig } from '@playwright/test';
import behaviour from './playwright.behaviour.config.ts';

// The same browsers over the built site itself, for what the stand-in site
// cannot show: its pages and addresses. It is a second config, not a second
// server, because Astro allows one preview server per project.
export default defineConfig({
  ...behaviour,
  testDir: 'tests/site',
  use: { ...behaviour.use, baseURL: 'http://localhost:4323' },
  webServer: {
    command: 'pnpm exec astro build && pnpm exec astro preview --host 127.0.0.1 --port 4323',
    url: 'http://localhost:4323',
    // A server left running would serve an old build.
    reuseExistingServer: false,
  },
});
