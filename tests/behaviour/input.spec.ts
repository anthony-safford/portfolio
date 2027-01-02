import { expect, test, type Page } from '@playwright/test';

// The stage fills the 1600 by 900 window, so a press strip is 72 deep.
const strip = {
  north: { x: 1100, y: 20 },
  east: { x: 1580, y: 250 },
  south: { x: 1100, y: 880 },
  west: { x: 20, y: 600 },
};
const middle = { x: 800, y: 600 };
// Outside every lean zone.
const centre = { x: 800, y: 450 };
// Where the stand-in's veil lies over the east strip, clear of the paper that a
// lifted edge leaves bare.
const veiled = { x: 1545, y: 720 };

type Place = (typeof strip)['east'];

async function open(page: Page, start = 'crossroads'): Promise<void> {
  await page.goto(`/?start=${start}`);
  await expect(page.getByTestId('name')).toHaveText(start);
}

const stateOf = (page: Page) => page.evaluate(() => window.harness.state());

async function expectResting(page: Page, sheet: string): Promise<void> {
  await expect.poll(() => stateOf(page)).toEqual({ kind: 'resting', sheet });
  await expect(page.getByTestId('name')).toHaveText([sheet]);
}

// A finger or pen as the page hears it, for movements no browser driver can make
// in all three engines.
async function point(page: Page, type: string, { x, y }: Place): Promise<void> {
  await page.evaluate(
    (event) => {
      document.elementFromPoint(event.clientX, event.clientY)?.dispatchEvent(
        new PointerEvent(event.type, {
          bubbles: true,
          cancelable: true,
          composed: true,
          pointerId: 7,
          pointerType: 'pen',
          isPrimary: true,
          clientX: event.clientX,
          clientY: event.clientY,
          detail: 1,
        }),
      );
    },
    { type, clientX: x, clientY: y },
  );
}

async function swipe(page: Page, from: Place, to: Place): Promise<void> {
  await point(page, 'pointerdown', from);
  await point(page, 'pointerup', to);
}

const makeTall = (page: Page) =>
  page.evaluate(() => {
    document.body.style.height = '3000px';
  });

test.describe('a mouse', () => {
  // [itest->req~input-mouse~2]
  test('leans toward the edge it nears, and lets go when it leaves', async ({ page }) => {
    await open(page);
    await page.mouse.move(1500, 250);
    expect(await stateOf(page)).toMatchObject({ kind: 'leaning', direction: 'east' });

    await page.mouse.move(centre.x, centre.y);
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });

  // [itest->req~input-mouse~2]
  test('lets go when it moves off the stage', async ({ page }) => {
    // Taller than the stage, which leaves a strip of surround beneath it.
    await page.setViewportSize({ width: 1600, height: 1100 });
    await open(page);
    await page.mouse.move(800, 890);
    expect(await stateOf(page)).toMatchObject({ kind: 'leaning', direction: 'south' });

    await page.mouse.move(800, 1000);
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });

  // [itest->req~input-mouse~2]
  test('turns with a click in a press strip', async ({ page }) => {
    await open(page);
    await page.mouse.click(strip.east.x, strip.east.y);
    await expectResting(page, 'workshop');
  });

  // [itest->req~input-mouse~2]
  test('turns with a click on a label', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: /north edge/ }).click();
    await expectResting(page, 'exhibition');
  });
});

test.describe('what is the sheet’s own', () => {
  // [itest->req~input-sheet-control-wins~1]
  test('keeps its click inside a press strip', async ({ page }) => {
    await open(page);
    // The mouse still leans on its way there; only the press is the sheet's.
    await page.getByTestId('control').click({ position: { x: 50, y: 20 } });
    expect(await stateOf(page)).toMatchObject({ kind: 'leaning', sheet: 'crossroads' });

    await page.mouse.click(veiled.x, veiled.y);
    expect(await stateOf(page)).toMatchObject({ kind: 'leaning', sheet: 'crossroads' });
  });

  // [itest->req~input-sheet-control-wins~1]
  test('keeps a drag and a swipe that start on it', async ({ page }) => {
    await open(page);
    await swipe(page, veiled, { x: 1000, y: veiled.y });
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });

    await point(page, 'pointerdown', veiled);
    await point(page, 'pointermove', { x: 500, y: veiled.y });
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });

  // [itest->req~input-sheet-control-wins~1]
  test('never takes a press from a label', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: /west edge/ }).click();
    await expectResting(page, 'guild-hall');
  });
});

test.describe('a tap', () => {
  test.use({ hasTouch: true });

  // [itest->req~input-tap~1]
  test('in a press strip is a click', async ({ page }) => {
    await open(page);
    await page.touchscreen.tap(strip.east.x, strip.east.y);
    await expectResting(page, 'workshop');
  });

  // [itest->req~input-tap~1]
  test('may wobble a little', async ({ page }) => {
    await open(page);
    await point(page, 'pointerdown', strip.east);
    await point(page, 'pointerup', { x: strip.east.x - 6, y: strip.east.y });
    await point(page, 'click', strip.east);
    await expectResting(page, 'workshop');
  });

  // [itest->req~input-tap~1]
  test('is not what a finished drag ends with', async ({ page }) => {
    await open(page);
    await point(page, 'pointerdown', strip.east);
    await page.waitForTimeout(350);
    const short = { x: 1500, y: strip.east.y };
    await point(page, 'pointerup', short);
    await point(page, 'click', strip.east);
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });
});

test.describe('the arrow keys', () => {
  // [itest->req~input-arrows~1]
  for (const [key, sheet] of [
    ['ArrowUp', 'exhibition'],
    ['ArrowRight', 'workshop'],
    ['ArrowDown', 'drawing-room'],
    ['ArrowLeft', 'guild-hall'],
  ] as const) {
    test(`press the edge they point to: ${key}`, async ({ page }) => {
      await open(page);
      await page.keyboard.press(key);
      await expectResting(page, sheet);
    });
  }

  // [itest->req~input-arrows~1]
  test('are refused at a dead end, as a press is', async ({ page }) => {
    await open(page, 'workshop');
    await page.keyboard.press('ArrowUp');
    expect(await stateOf(page)).toMatchObject({ kind: 'refusing', direction: 'north' });
  });

  // [itest->req~input-arrows~1]
  test('reach a claimed edge’s sheet', async ({ page }) => {
    await open(page, 'exhibition');
    await page.keyboard.press('ArrowLeft');
    expect(await page.evaluate(() => window.harness.claimedPresses)).toEqual(['west']);
  });

  // [itest->req~input-arrows-ignored~1]
  test('belong to a text field that has focus', async ({ page }) => {
    await open(page);
    await page.getByTestId('field').focus();
    await page.keyboard.press('ArrowRight');
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });

  // [itest->req~input-arrows-ignored~1]
  test('are left alone when the sheet has handled them', async ({ page }) => {
    await open(page);
    await page.getByTestId('name').evaluate((name) => {
      if (name.parentElement !== null) name.parentElement.dataset['isHolding'] = 'true';
    });
    await page.keyboard.press('ArrowRight');
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });

  // [itest->req~input-arrows-ignored~1]
  for (const held of ['repeat', 'altKey', 'ctrlKey', 'metaKey', 'shiftKey']) {
    test(`do nothing with ${held}`, async ({ page }) => {
      await open(page);
      // Made in the page, since a real Alt and arrow would leave it.
      await page.evaluate((flag) => {
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            bubbles: true,
            cancelable: true,
            [flag]: true,
          }),
        );
      }, held);
      expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
    });
  }
});

test.describe('the keyboard', () => {
  const focused = (page: Page) => page.evaluate(() => document.activeElement?.textContent);
  const shownLabels = (page: Page) => page.getByRole('button', { name: / edge$/ });

  // [itest->req~input-keyboard~2]
  test('tabs through each label that is shown, in order', async ({ page }) => {
    await open(page);
    for (const label of ['(PROJECTS)', '(WORK)', '(CONTACT)', '(CONSULT)']) {
      await page.keyboard.press('Tab');
      expect(await focused(page)).toBe(label);
    }
  });

  // [itest->req~input-keyboard~2]
  test('shows no label on a spin', async ({ page }) => {
    await open(page, 'drawing-room');
    await expect(shownLabels(page)).toHaveText(['(CROSSROADS)', '(SITE)']);
  });

  // [itest->req~input-keyboard~2]
  test('presses the focused label with Enter', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: /east edge/ }).focus();
    await page.keyboard.press('Enter');
    await expectResting(page, 'workshop');
  });

  // [itest->req~input-keyboard~2]
  test('reaches a claimed edge that shows a label', async ({ page }) => {
    await open(page, 'exhibition');
    await page.getByRole('button', { name: /west edge/ }).focus();
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.harness.claimedPresses)).toEqual(['west']);
  });
});

test.describe('a page that can scroll', () => {
  // [itest->req~input-arrows-not-scroll~1]
  test('scrolls for an arrow key, and turns once it cannot', async ({ page }) => {
    await open(page);
    await makeTall(page);
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });

    // Nothing lies to the east, so that key still turns.
    await page.keyboard.press('ArrowRight');
    await expectResting(page, 'workshop');
  });

  // [itest->req~input-arrows-not-scroll~1]
  test('does not turn for a swipe that would scroll it', async ({ page }) => {
    await open(page);
    await makeTall(page);
    await swipe(page, middle, { x: middle.x, y: middle.y - 300 });
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });
});

// Real touches, with the browser free to take them over, which only Chromium
// can be driven to make.
test.describe('a real finger', () => {
  test.use({ hasTouch: true });
  test.skip(({ browserName }) => browserName !== 'chromium', 'needs the Chrome protocol');

  async function finger(page: Page, from: Place, to: Place, pause: number): Promise<void> {
    const session = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: Place) =>
      session.send('Input.dispatchTouchEvent', { type, touchPoints: at === undefined ? [] : [at] });
    await touch('touchStart', from);
    for (const step of [0.25, 0.5, 0.75, 1]) {
      await page.waitForTimeout(pause);
      await touch('touchMove', {
        x: from.x + (to.x - from.x) * step,
        y: from.y + (to.y - from.y) * step,
      });
    }
    await touch('touchEnd');
  }

  test('turns by dragging past the middle', async ({ page }) => {
    await open(page);
    await finger(page, strip.east, { x: 600, y: strip.east.y }, 100);
    await expectResting(page, 'workshop');
  });

  test('lets go short of the middle', async ({ page }) => {
    await open(page);
    await finger(page, strip.east, { x: 1100, y: strip.east.y }, 100);
    expect(await stateOf(page)).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });

  test('turns by swiping from the middle', async ({ page }) => {
    await open(page);
    await finger(page, middle, { x: middle.x - 300, y: middle.y }, 10);
    await expectResting(page, 'workshop');
  });
});
