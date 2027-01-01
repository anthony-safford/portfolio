import { expect, test, type Locator, type Page } from '@playwright/test';

// The stage fills the 1600 by 900 window, so a lean zone is 320 deep.
const surroundColour = '#2a211b';
// The sheet's face, and the blank paper of its reverse.
const face = [241, 239, 232];
const blank = [190, 186, 172];

async function open(page: Page, start = 'crossroads'): Promise<void> {
  await page.goto(`/?start=${start}`);
  await expect(page.getByTestId('name')).toHaveText(start);
}

// The box a sheet is mounted in, which is the leaf.
const leafOf = (page: Page, sheet: string): Locator =>
  page.getByTestId('name').filter({ hasText: sheet }).locator('..');

const stateOf = (page: Page) => page.evaluate(() => window.harness.state());

const expectResting = (page: Page, sheet: string) =>
  expect.poll(() => stateOf(page)).toEqual({ kind: 'resting', sheet });

const animationsOn = (leaf: Locator) => leaf.evaluate((element) => element.getAnimations().length);

// Holds every animation at one moment, once the leaf has started to move.
async function holdAt(page: Page, leaf: Locator, milliseconds: number): Promise<void> {
  await expect.poll(() => animationsOn(leaf)).toBeGreaterThan(0);
  await page.evaluate((time) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = time;
    }
  }, milliseconds);
}

const resume = (page: Page) =>
  page.evaluate(() => {
    for (const animation of document.getAnimations()) animation.play();
  });

const shapeOf = (leaf: Locator) =>
  leaf.evaluate((element) => {
    const style = getComputedStyle(element);
    const { m11, m13, m23 } = new DOMMatrix(style.transform);
    return {
      transform: style.transform,
      origin: style.transformOrigin,
      opacity: Number(style.opacity),
      m11,
      m13,
      m23,
    };
  });

// How far the leaf is from flat, whichever way it swings.
const degreesOf = async (leaf: Locator): Promise<number> => {
  const { m13, m23 } = await shapeOf(leaf);
  return (Math.asin(Math.max(Math.abs(m13), Math.abs(m23))) * 180) / Math.PI;
};

async function colourAt(page: Page, x: number, y: number): Promise<number[]> {
  const shot = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const context = new OffscreenCanvas(1, 1).getContext('2d');
    context?.drawImage(image, 0, 0);
    return [...(context?.getImageData(0, 0, 1, 1).data ?? [])].slice(0, 3);
  }, shot.toString('base64'));
}

test.describe('a turn', () => {
  // [itest->req~turn-direction~1]
  for (const { key, origin, axis, sign } of [
    { key: 'ArrowUp', origin: '800px 900px', axis: 'm23', sign: -1 },
    { key: 'ArrowRight', origin: '0px 450px', axis: 'm13', sign: 1 },
    { key: 'ArrowDown', origin: '800px 0px', axis: 'm23', sign: 1 },
    { key: 'ArrowLeft', origin: '1600px 450px', axis: 'm13', sign: -1 },
  ] as const) {
    test(`swings the way it was pressed, on the opposite hinge: ${key}`, async ({ page }) => {
      await open(page);
      const leaf = leafOf(page, 'crossroads');
      await page.keyboard.press(key);
      await holdAt(page, leaf, 200);

      const shape = await shapeOf(leaf);
      expect(shape.origin).toBe(origin);
      expect(shape[axis] * sign).toBeGreaterThan(0.1);
    });
  }

  // [itest->req~turn-leaf-clipped~1]
  test('never leaves the stage', async ({ page }) => {
    // Draws the stage 1200 by 675 at (100, 100), with surround on every side.
    const openWithSurround = async () => {
      await open(page);
      await page.addStyleTag({
        content: `body { background: ${surroundColour} } #stage { margin: 100px; width: 1200px !important }`,
      });
    };
    await openWithSurround();
    const surround = [
      { x: 0, y: 0, width: 99, height: 900 },
      { x: 1301, y: 0, width: 299, height: 900 },
      { x: 0, y: 0, width: 1600, height: 99 },
      { x: 0, y: 776, width: 1600, height: 124 },
    ];
    const look = async () => {
      const shots = [];
      for (const clip of surround) shots.push(await page.screenshot({ clip }));
      return shots;
    };
    const atRest = await look();

    const leaf = leafOf(page, 'crossroads');
    for (const key of ['ArrowRight', 'ArrowUp']) {
      await openWithSurround();
      await page.keyboard.press(key);
      for (const time of [100, 200, 300, 500]) {
        await holdAt(page, leaf, time);
        expect(await look()).toEqual(atRest);
      }
    }
  });
});

test.describe('a lean', () => {
  // [itest->req~turn-lean-lift~1]
  test('lifts its edge as far as it has come, about the opposite edge', async ({ page }) => {
    await open(page);
    const leaf = leafOf(page, 'crossroads');

    // Half way into the east lean zone.
    await page.mouse.move(1440, 450);
    await expect.poll(() => degreesOf(leaf)).toBeCloseTo(5.5, 1);
    expect((await shapeOf(leaf)).origin).toBe('0px 450px');
    expect((await shapeOf(leaf)).m13).toBeGreaterThan(0);
    // Held, it follows without smoothing.
    expect(await animationsOn(leaf)).toBe(0);

    // Three quarters of the way into the north one.
    await page.mouse.move(800, 80);
    await expect.poll(() => degreesOf(leaf)).toBeCloseTo(8.25, 1);
    expect((await shapeOf(leaf)).origin).toBe('800px 900px');
  });

  // [itest->req~turn-lean-lift~1]
  test('lets the edge fall back when the mouse leaves', async ({ page }) => {
    // Taller than the stage, which leaves a strip of surround beneath it.
    await page.setViewportSize({ width: 1600, height: 1100 });
    await open(page);
    const leaf = leafOf(page, 'crossroads');
    await page.mouse.move(800, 890);
    // The fall is over quickly, so it is noted as it starts.
    await leaf.evaluate((element) => {
      const animate = element.animate.bind(element);
      element.animate = (frames, timing) => {
        element.dataset['fall'] = JSON.stringify(frames);
        return animate(frames, timing);
      };
    });
    await page.mouse.move(800, 1000);

    // From where it was seen, which is nearly the whole lift, down to flat.
    await expect(leaf).toHaveAttribute('data-fall', /rotateX\(10\.6.*rotateX\(0deg\)/);
    await expect.poll(() => animationsOn(leaf)).toBe(0);
    expect((await shapeOf(leaf)).transform).toBe('none');
  });

  // [itest->req~turn-lean-blank~1]
  for (const { edge, hover, gap } of [
    { edge: 'north', hover: { x: 800, y: 1 }, gap: { x: 400, y: 6 } },
    { edge: 'east', hover: { x: 1599, y: 450 }, gap: { x: 1585, y: 250 } },
    { edge: 'south', hover: { x: 800, y: 899 }, gap: { x: 400, y: 894 } },
    { edge: 'west', hover: { x: 1, y: 450 }, gap: { x: 15, y: 650 } },
  ]) {
    test(`shows blank paper beneath the ${edge} edge, with no other sheet`, async ({ page }) => {
      await open(page);
      await page.mouse.move(hover.x, hover.y);
      expect(await stateOf(page)).toMatchObject({ kind: 'leaning', direction: edge });

      const beneath = await colourAt(page, gap.x, gap.y);
      // Near enough, since the lifted edge casts a shadow on it.
      for (const [channel, value] of blank.entries()) {
        expect(Math.abs((beneath[channel] ?? 0) - value)).toBeLessThan(25);
      }
      await expect(page.getByTestId('name')).toHaveText(['crossroads']);
    });
  }
});

test.describe('a spin', () => {
  // [itest->req~turn-spin~1]
  for (const { key, sign, last } of [
    { key: 'ArrowRight', sign: 1, last: 'rotateY(-360deg)' },
    { key: 'ArrowLeft', sign: -1, last: 'rotateY(360deg)' },
  ]) {
    test(`goes all the way round its centre line: ${key}`, async ({ page }) => {
      await open(page, 'drawing-room');
      const leaf = leafOf(page, 'drawing-room');
      await page.keyboard.press(key);

      await holdAt(page, leaf, 200);
      const early = await shapeOf(leaf);
      expect(early.origin).toBe('800px 450px');
      expect(early.m13 * sign).toBeGreaterThan(0.1);
      expect(await colourAt(page, 800, 450)).toEqual(face);
      await expect(page.getByTestId('name')).toHaveCount(1);

      // Between a quarter and three quarters round, it shows its blank reverse.
      await holdAt(page, leaf, 340);
      expect((await shapeOf(leaf)).m11).toBeLessThan(0);
      expect(await colourAt(page, 800, 450)).toEqual(blank);

      const end = await leaf.evaluate((element) => {
        const [animation] = element.getAnimations();
        const effect = animation?.effect as KeyframeEffect;
        return String(effect.getKeyframes().at(-1)?.['transform']);
      });
      expect(end).toContain(last);

      await resume(page);
      await expectResting(page, 'drawing-room');
      await expect(page.getByTestId('name')).toHaveCount(1);
    });
  }
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  // [itest->req~turn-reduced-motion~1]
  test('keeps a leaning edge down, and still passes the lean on', async ({ page }) => {
    await open(page);
    const leaf = leafOf(page, 'crossroads');
    await page.mouse.move(1599, 450);

    await expect(leaf).toHaveAttribute('data-lean', 'east');
    expect((await shapeOf(leaf)).transform).toBe('none');
    expect(await animationsOn(leaf)).toBe(0);
  });

  // [itest->req~turn-reduced-fade~1]
  test('fades the old sheet away over the new one', async ({ page }) => {
    await open(page);
    const leaving = leafOf(page, 'crossroads');
    const arriving = leafOf(page, 'workshop');
    await page.keyboard.press('ArrowRight');
    await holdAt(page, leaving, 100);

    const fading = await shapeOf(leaving);
    expect(fading.transform).toBe('none');
    expect(fading.opacity).toBeCloseTo(0.5, 1);
    await expect(arriving).toBeVisible();
    expect(await shapeOf(arriving)).toMatchObject({ transform: 'none', opacity: 1 });

    await resume(page);
    await expectResting(page, 'workshop');
    await expect(page.getByTestId('name')).toHaveText(['workshop']);
  });

  // [itest->req~turn-reduced-spin~1]
  test('dips a spinning sheet and brings it back', async ({ page }) => {
    await open(page, 'drawing-room');
    const leaf = leafOf(page, 'drawing-room');
    await page.keyboard.press('ArrowRight');
    await holdAt(page, leaf, 100);

    const dipped = await shapeOf(leaf);
    expect(dipped.transform).toBe('none');
    expect(dipped.opacity).toBeCloseTo(0.6, 2);

    await resume(page);
    await expectResting(page, 'drawing-room');
    expect((await shapeOf(leaf)).opacity).toBe(1);
  });
});
