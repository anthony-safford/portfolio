import type { CloudflareConfig } from 'cf/config';

// Static assets only: no Worker code, no bindings (ADR 0001).
export default {
  worker: {
    name: 'portfolio',
    compatibilityDate: '2026-12-16',
    assets: { notFoundHandling: '404-page' },
  },
} satisfies CloudflareConfig;
