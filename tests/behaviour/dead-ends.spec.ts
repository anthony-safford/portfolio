import { expect, test, type Locator, type Page } from '@playwright/test';

// The stage fills the 1600 by 900 window.
const middle = { x: 800, y: 450 };

async function open(page: Page, start = 'workshop'): Promise<void> {
  await page.goto(`/?start=${start}`);
  await expect(page.getByTestId('name')).toHaveText(start);
}

// The box a sheet is mounted in, which is what strains.
const leafOf = (page: Page, sheet: string): Locator =>
  page.getByTestId('name').filter({ hasText: sheet }).locator('..');

const noteOn = (page: Page): Locator => page.getByRole('status').locator('> *');

const stateOf = (page: Page) => page.evaluate(() => window.harness.state());

// Long enough for the whole attempt.
const expectResting = (page: Page, sheet: string) =>
  expect.poll(() => stateOf(page)).toEqual({ kind: 'resting', sheet });

const animationsOn = (leaf: Locator) => leaf.evaluate((element) => element.getAnimations().length);

// Where the sheet's first animation ends up, which tells the shake from the strain.
const lastTransformOf = (leaf: Locator) =>
  leaf.evaluate((element) => {
    const effect = element.getAnimations()[0]?.effect as KeyframeEffect | undefined;
    return String(effect?.getKeyframes().at(1)?.['transform']);
  });

// Holds every animation at one moment, once the sheet has started to move.
async function holdAt(page: Page, leaf: Locator, milliseconds: number): Promise<void> {
  await expect.poll(() => animationsOn(leaf)).toBeGreaterThan(0);
  await page.evaluate((time) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = time;
    }
  }, milliseconds);
}

const shapeOf = (leaf: Locator) =>
  leaf.evaluate((element) => {
    const style = getComputedStyle(element);
    const { m13, m23, m41 } = new DOMMatrix(style.transform);
    return { transform: style.transform, origin: style.transformOrigin, m13, m23, m41 };
  });

const boxOf = async (element: Locator) => {
  const box = await element.boundingBox();
  if (box === null) throw new Error('It is not drawn.');
  return box;
};

test.describe('a dead end', () => {
  // [itest->req~deadend-routine~1]
  for (const { key, origin, sign } of [
    { key: 'ArrowUp', origin: '800px 900px', sign: -1 },
    { key: 'ArrowDown', origin: '800px 0px', sign: 1 },
  ]) {
    test(`strains on the opposite hinge, shakes and settles: ${key}`, async ({ page }) => {
      await open(page);
      const leaf = leafOf(page, 'workshop');
      await page.keyboard.press(key);

      // The first strain is at its height.
      await holdAt(page, leaf, 480);
      const strained = await shapeOf(leaf);
      expect(strained.origin).toBe(origin);
      expect(strained.m23 * sign).toBeCloseTo(Math.sin((44 * Math.PI) / 180), 2);
      await expect(page.getByTestId('name')).toHaveCount(1);

      // Then the head shake, flat, about the centre. It starts when the strain
      // has finished. WebKit now and then reports a forced finish only when the
      // strain would have ended, so look often enough not to miss the shake.
      await leaf.evaluate((element) => {
        for (const animation of element.getAnimations()) animation.finish();
      });
      await expect.poll(() => lastTransformOf(leaf), { intervals: [50] }).toContain('translateX');
      await holdAt(page, leaf, 45);
      const shaking = await shapeOf(leaf);
      expect(shaking.origin).toBe('800px 450px');
      expect(shaking.m23).toBe(0);
      // The first swing, to the left.
      expect(shaking.m41).toBeLessThan(-6);

      await page.evaluate(() => {
        for (const animation of document.getAnimations()) animation.finish();
      });
      await expectResting(page, 'workshop');
      expect((await shapeOf(leaf)).transform).toBe('none');
      expect(await animationsOn(leaf)).toBe(0);
    });
  }

  // [itest->req~deadend-routine~1]
  test('settles by itself, and opens input again', async ({ page }) => {
    await open(page);
    await page.keyboard.press('ArrowUp');
    expect(await stateOf(page)).toMatchObject({ kind: 'refusing', count: 1 });
    await expectResting(page, 'workshop');
    await page.keyboard.press('ArrowUp');
    expect(await stateOf(page)).toMatchObject({ kind: 'refusing', count: 2 });
  });
});

test.describe('the note', () => {
  // [itest->req~deadend-note-beside-edge~1]
  for (const { start, key, edge } of [
    { start: 'workshop', key: 'ArrowUp', edge: 'north' },
    { start: 'workshop', key: 'ArrowDown', edge: 'south' },
    { start: 'drawing-room', key: 'ArrowRight', edge: 'east' },
    { start: 'drawing-room', key: 'ArrowLeft', edge: 'west' },
  ]) {
    test(`sits on the ${edge} side of the stage`, async ({ page }) => {
      await open(page, start);
      await page.keyboard.press(key);
      await expect(noteOn(page)).toHaveCount(1);

      const { x, y, width, height } = await boxOf(noteOn(page));
      const centre = { x: x + width / 2, y: y + height / 2 };
      const [across, down] = [centre.x - middle.x, centre.y - middle.y];
      if (edge === 'north' || edge === 'south') {
        expect(Math.abs(across)).toBeLessThan(10);
        expect(down * (edge === 'north' ? -1 : 1)).toBeGreaterThan(200);
      } else {
        expect(Math.abs(down)).toBeLessThan(20);
        expect(across * (edge === 'west' ? -1 : 1)).toBeGreaterThan(200);
      }
    });
  }

  // [itest->req~deadend-note-one-at-a-time~1]
  test('gives way to the next, and goes as a turn begins', async ({ page }) => {
    await open(page);
    await page.keyboard.press('ArrowUp');
    await expect(noteOn(page)).toHaveCount(1);
    const first = await boxOf(noteOn(page));

    await expectResting(page, 'workshop');
    await page.keyboard.press('ArrowDown');
    await expect(noteOn(page)).toHaveCount(1);
    expect((await boxOf(noteOn(page))).y).toBeGreaterThan(first.y + 200);

    await expectResting(page, 'workshop');
    await page.keyboard.press('ArrowLeft');
    expect(await stateOf(page)).toMatchObject({ kind: 'turning' });
    expect(await noteOn(page).count()).toBe(0);
  });

  // [itest->req~deadend-note-one-at-a-time~1]
  test('goes when the visitor leaves the sheet without a turn', async ({ page }) => {
    await open(page);
    await page.keyboard.press('ArrowUp');
    await expect(noteOn(page)).toHaveCount(1);
    await page.evaluate(() => {
      window.harness.arrive('crossroads');
    });
    await expectResting(page, 'crossroads');
    expect(await noteOn(page).count()).toBe(0);
  });

  test('fades away by itself', async ({ page }) => {
    await open(page);
    await page.keyboard.press('ArrowUp');
    await expect(noteOn(page)).toHaveCount(1);
    await page.evaluate(() => {
      for (const animation of document.getAnimations()) animation.finish();
    });
    await expect(noteOn(page)).toHaveCount(0);
  });
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  // [itest->req~deadend-reduced-flash~1]
  for (const { key, edge } of [
    { key: 'ArrowUp', edge: 'north' },
    { key: 'ArrowDown', edge: 'south' },
  ]) {
    test(`flashes the ${edge} edge, keeps the sheet still and pins the note`, async ({ page }) => {
      await open(page);
      const leaf = leafOf(page, 'workshop');
      const flash = page.locator('[data-flash]');
      await page.keyboard.press(key);

      await holdAt(page, flash, 200);
      await expect(flash).toHaveAttribute('data-flash', edge);
      expect(await animationsOn(leaf)).toBe(0);
      expect((await shapeOf(leaf)).transform).toBe('none');
      await expect(noteOn(page)).toHaveCount(1);
      // By opacity only.
      expect((await shapeOf(noteOn(page))).transform).toBe('none');

      await page.evaluate(() => {
        for (const animation of document.getAnimations()) animation.play();
      });
      await expectResting(page, 'workshop');
      await expect(flash).toHaveCount(0);
      await expect(noteOn(page)).toHaveCount(1);
    });
  }
});
