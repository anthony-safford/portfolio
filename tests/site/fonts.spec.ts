import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const paths = ['/', '/workshop', '/guild-hall', '/exhibition', '/drawing-room', '/pumping-station'];

const read = (file: string) =>
  readFileSync(new URL(`../../src/tokens/fonts/files/${file}`, import.meta.url));

const labels = (page: Page) => page.locator('#stage button:visible');

// The build renames the families, but each new name starts with the old one.
const statusesOf = (page: Page, family: string) =>
  page.evaluate(
    (name) =>
      [...document.fonts]
        .filter((face) => face.family.includes(name) && !face.family.includes('fallback'))
        .map((face) => `${face.style} ${face.status}`),
    family,
  );

async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(labels(page).first()).toBeVisible();
}

const boxesOfLabels = (page: Page) =>
  labels(page).evaluateAll((buttons) =>
    buttons.map((button) => {
      const { x, y, width, height } = button.getBoundingClientRect();
      return { x, y, width, height };
    }),
  );

// [itest->req~fonts-self-hosted~1]
test('no page asks another host for anything, fonts included', async ({ page, baseURL }) => {
  const requested: URL[] = [];
  page.on('request', (request) => requested.push(new URL(request.url())));
  for (const path of paths) {
    await open(page, path);
    await expect.poll(() => statusesOf(page, 'IM Fell English')).toContain('italic loaded');
  }
  // A turn, and the note a dead end pins.
  await open(page, '/');
  await page.keyboard.press('ArrowRight');
  // The arrows are dead until the turn is over.
  await expect(page.locator('[data-placeholder]')).toHaveText(['Workshop']);
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('status')).not.toBeEmpty();

  expect(requested.filter(({ pathname }) => pathname.endsWith('.woff2'))).not.toEqual([]);
  const { origin } = new URL(baseURL ?? '');
  expect(requested.filter((url) => url.origin !== origin).map(String)).toEqual([]);
});

for (const path of paths) {
  // [itest->req~fonts-preload-sheet~2]
  test(`${path} preloads the labels' face alone, its sheet being unbuilt`, async ({ page }) => {
    await open(page, path);
    const links = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((all) => all.map((link) => link.getAttribute('href') ?? ''));
    expect(links).toHaveLength(1);
    const served = await page.request.get(links[0] ?? '');
    expect((await served.body()).equals(read('jetbrains-mono-700.woff2'))).toBe(true);
    // The stand-in's name is in a served face too, which it does not preload.
    await expect.poll(() => statusesOf(page, 'Goudy')).toEqual(['normal loaded']);
    // The note's italic follows in idle time, without a preload.
    await expect.poll(() => statusesOf(page, 'IM Fell English')).toContain('italic loaded');
  });

  // [itest->req~fonts-fallback-metrics~2]
  test(`${path} keeps its labels in place with fonts blocked`, async ({ page, context }) => {
    await open(page, path);
    await expect.poll(() => statusesOf(page, 'JetBrains Mono')).toEqual(['normal loaded']);
    const loaded = await boxesOfLabels(page);

    const blocked = await context.newPage();
    await blocked.route('**/*.woff2', (route) => route.abort());
    await open(blocked, path);
    await expect.poll(() => statusesOf(blocked, 'JetBrains Mono')).toEqual(['normal error']);
    const fallen = await boxesOfLabels(blocked);

    expect(fallen).toHaveLength(loaded.length);
    for (const [index, box] of fallen.entries()) {
      for (const side of ['x', 'y', 'width', 'height'] as const) {
        expect(Math.abs(box[side] - (loaded[index]?.[side] ?? 0))).toBeLessThanOrEqual(2);
      }
    }
  });
}
