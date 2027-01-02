import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page, type Route } from '@playwright/test';

const folder = new URL('../../src/tokens/fonts/files/', import.meta.url);
const files = readdirSync(folder).map((name) => ({
  name,
  bytes: readFileSync(new URL(name, folder)),
}));

const labelFace = 'jetbrains-mono-700.woff2';
const goudy = 'goudy-bookletter-1911-400.woff2';
const italic = 'im-fell-english-400-italic.woff2';
const hall = ['im-fell-english-400.woff2', italic, 'im-fell-english-sc-400.woff2', labelFace];

// A built page is served hashed names, so a face is known by its bytes.
async function preloadedFiles(page: Page): Promise<string[]> {
  const links = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href') ?? ''));
  const names = await Promise.all(
    links.map(async (link) => {
      const body = await (await page.request.get(link)).body();
      return files.find(({ bytes }) => bytes.equals(body))?.name ?? link;
    }),
  );
  return names.toSorted();
}

for (const { sheet, faces } of [
  { sheet: 'crossroads', faces: [labelFace] },
  { sheet: 'workshop', faces: hall },
  { sheet: 'guild-hall', faces: hall },
  { sheet: 'exhibition', faces: [goudy, italic, labelFace] },
  { sheet: 'drawing-room', faces: [goudy, italic, labelFace] },
  { sheet: 'pumping-station', faces: [goudy, labelFace] },
]) {
  // [itest->req~fonts-preload-sheet~2]
  test(`${sheet}, once built, preloads its own faces and no other`, async ({ page }) => {
    await page.goto(`/built/${sheet}`);
    expect(await preloadedFiles(page)).toEqual(faces.toSorted());
  });
}

test.describe('a sheet that waits for its faces', () => {
  const stateOf = (page: Page) => page.evaluate(() => window.harness.state());
  const atRestOnWorkshop = { kind: 'resting', sheet: 'workshop' };

  // Opens Crossroads with the Workshop waiting, and hands each font request to
  // the test from the moment the turn is pressed.
  async function turnToWorkshop(page: Page, take: (route: Route) => unknown): Promise<void> {
    await page.goto('/?start=crossroads&waits=workshop');
    await expect(page.getByTestId('name')).toHaveText('crossroads');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.route('**/*.woff2', take);
    await page.keyboard.press('ArrowRight');
  }

  // [itest->req~fonts-ready-wait~2]
  test('is not ready while they are on their way', async ({ page }) => {
    const held: Route[] = [];
    await turnToWorkshop(page, (route) => held.push(route));
    // Longer than the turn takes, and shorter than the wait.
    await page.waitForTimeout(1500);
    expect(await stateOf(page)).toMatchObject({ kind: 'turning', to: 'workshop' });
    expect(held.length).toBeGreaterThan(0);

    await Promise.all(held.map((route) => route.continue()));
    await expect.poll(() => stateOf(page)).toEqual(atRestOnWorkshop);
  });

  // [itest->req~fonts-ready-wait~2]
  test('is ready after 3 seconds without them', async ({ page }) => {
    const pressed = Date.now();
    await turnToWorkshop(page, () => {
      // Never answered.
    });
    await expect.poll(() => stateOf(page), { timeout: 8000 }).toEqual(atRestOnWorkshop);
    expect(Date.now() - pressed).toBeGreaterThanOrEqual(3000);
  });

  // [itest->req~fonts-ready-wait~2]
  test('is ready, not failed, when they cannot be loaded', async ({ page }) => {
    await turnToWorkshop(page, (route) => route.abort());
    // A failed sheet would leave the turn locked, and a late one would take 3 s.
    await expect.poll(() => stateOf(page), { timeout: 2500 }).toEqual(atRestOnWorkshop);
  });
});
