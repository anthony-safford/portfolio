import { defineConfig } from 'astro/config';
import { describeFonts } from './src/tokens/fonts/astro-fonts.ts';

// The site is fully static (ADR 0001): no adapter, no server code.
export default defineConfig({
  site: 'https://safford.dev',
  output: 'static',
  // A file per page, such as workshop.html, which the host serves at /workshop
  // and redirects /workshop/ to.
  build: { format: 'file' },
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  fonts: describeFonts(),
});
