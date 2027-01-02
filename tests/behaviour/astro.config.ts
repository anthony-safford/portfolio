// The site the behaviour tests run against: the real shell with stand-in sheets.
// It lives outside src/pages, so the site's own build cannot reach it.
import { defineConfig } from 'astro/config';
import { describeFonts } from '../../src/tokens/fonts/astro-fonts.ts';

export default defineConfig({
  srcDir: './tests/behaviour/site',
  outDir: './dist-behaviour',
  devToolbar: { enabled: false },
  fonts: describeFonts(),
});
