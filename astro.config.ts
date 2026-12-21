import { defineConfig } from 'astro/config';

// The site is fully static (ADR 0001): no adapter, no server code.
export default defineConfig({
  site: 'https://safford.dev',
  output: 'static',
  devToolbar: { enabled: false },
});
