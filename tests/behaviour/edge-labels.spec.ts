import { expect, test, type Locator, type Page } from '@playwright/test';

// The stage fills the 1600 by 900 window, whose width is 1509.43 stage units.
const stage = { width: 1600, height: 900 };
const offset = (16.6 * stage.width) / 1509.43;
const middle = { x: 800, y: 450 };
// Inside the east lean zone, clear of the label and of the stand-in's controls.
const nearEast = { x: 1500, y: 250 };

const ink = 'rgb(22, 21, 19)';
const paper = 'rgb(251, 250, 246)';

async function open(page: Page, start = 'crossroads'): Promise<void> {
  await page.goto(`/?start=${start}`);
  await expect(page.getByTestId('name')).toHaveText(start);
}

const labelOn = (page: Page, edge: string): Locator =>
  page.getByRole('button', { name: new RegExp(`, ${edge} edge$`) });

const coloursOf = (label: Locator) =>
  label.evaluate((element) => {
    const { color, backgroundColor } = getComputedStyle(element);
    return { color, backgroundColor };
  });

// At rest the paper lets a little of the sheet through, and browsers write that
// color in different ways.
const expectAtRest = async (label: Locator): Promise<void> => {
  await expect.poll(async () => (await coloursOf(label)).color).toBe(ink);
  await expect.poll(async () => (await coloursOf(label)).backgroundColor).toContain('0.86');
};

const hasStageFocus = (page: Page) =>
  page.evaluate(() => document.activeElement === document.querySelector('#stage'));

test.describe('a label', () => {
  // [itest->req~label-focusable~2]
  test('is named by its words and its edge', async ({ page }) => {
    await open(page);
    for (const name of [
      '(PROJECTS), north edge',
      '(WORK), east edge',
      '(CONTACT), south edge',
      '(CONSULT), west edge',
    ]) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name, exact: true })).toBeFocused();
    }
  });

  // [itest->req~label-focusable~2]
  test('shows a ring when the keyboard reaches it', async ({ page }) => {
    await open(page);
    await page.keyboard.press('Tab');
    const ring = await labelOn(page, 'north').evaluate((element) => {
      const { outlineStyle, outlineWidth, outlineOffset, outlineColor } = getComputedStyle(element);
      return { outlineStyle, outlineWidth, outlineOffset, outlineColor };
    });
    expect(ring).toEqual({
      outlineStyle: 'solid',
      outlineWidth: '2px',
      outlineOffset: '2px',
      outlineColor: ink,
    });
  });

  // [itest->req~label-placement~1]
  test('sits centred on its edge, the same way in from each', async ({ page }) => {
    await open(page);
    const boxOf = async (edge: string) => {
      const box = await labelOn(page, edge).boundingBox();
      if (box === null) throw new Error(`The ${edge} label is not shown.`);
      return box;
    };
    const north = await boxOf('north');
    const south = await boxOf('south');
    const west = await boxOf('west');
    const east = await boxOf('east');

    for (const level of [north, south]) {
      expect(level.x + level.width / 2).toBeCloseTo(middle.x, 0);
      expect(level.width).toBeGreaterThan(level.height);
    }
    for (const upright of [west, east]) {
      expect(upright.y + upright.height / 2).toBeCloseTo(middle.y, 0);
      expect(upright.height).toBeGreaterThan(upright.width);
    }
    expect(north.y).toBeCloseTo(offset, 0);
    expect(stage.height - (south.y + south.height)).toBeCloseTo(offset, 0);
    expect(west.x).toBeCloseTo(offset, 0);
    expect(stage.width - (east.x + east.width)).toBeCloseTo(offset, 0);
  });

  // [itest->req~label-placement~1]
  test('reads up the west edge and down the east', async ({ page }) => {
    await open(page);
    // Which way the words run down the page: -1 is up it and 1 is down it.
    const runOf = (edge: string) =>
      labelOn(page, edge).evaluate((element) =>
        Math.round(new DOMMatrix(getComputedStyle(element).transform).b),
      );
    expect(await runOf('west')).toBe(-1);
    expect(await runOf('east')).toBe(1);
    expect(await runOf('north')).toBe(0);
    expect(await runOf('south')).toBe(0);
  });
});

test.describe('the highlight', () => {
  // [itest->req~label-highlight~1]
  test('inverts the label leaned toward, and no other', async ({ page }) => {
    await open(page);
    await page.mouse.move(nearEast.x, nearEast.y);
    await expect
      .poll(() => coloursOf(labelOn(page, 'east')))
      .toEqual({ color: paper, backgroundColor: ink });
    await expectAtRest(labelOn(page, 'west'));

    await page.mouse.move(middle.x, middle.y);
    await expectAtRest(labelOn(page, 'east'));
  });

  // [itest->req~label-highlight~1]
  test('turns a claimed label to solid paper under the pointer', async ({ page }) => {
    await open(page, 'exhibition');
    const label = labelOn(page, 'west');
    await expectAtRest(label);
    await label.hover();
    await expect.poll(() => coloursOf(label)).toEqual({ color: ink, backgroundColor: paper });
  });

  // [itest->req~label-highlight~1]
  test('turns a claimed label to solid paper under the keyboard', async ({ page }) => {
    await open(page, 'exhibition');
    // The south label comes first, and then the claimed one.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect
      .poll(() => coloursOf(labelOn(page, 'west')))
      .toEqual({ color: ink, backgroundColor: paper });
  });

  // [itest->req~label-highlight~1]
  test('still changes over 0.3 seconds under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const duration = await labelOn(page, 'east').evaluate(
      (element) => getComputedStyle(element).transitionDuration,
    );
    expect(duration).toBe('0.3s, 0.3s');
  });
});

test.describe('a focused label that is hidden', () => {
  // [itest->req~label-hidden-focus~1]
  test('leaves focus on the stage after a turn to a dead end', async ({ page }) => {
    await open(page);
    await labelOn(page, 'north').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('name')).toHaveText(['exhibition']);
    await expect.poll(() => hasStageFocus(page)).toBe(true);
    await expect(page.locator('#stage')).toHaveCSS('outline-style', 'none');
  });

  // [itest->req~label-hidden-focus~1]
  test('leaves focus on the stage when its sheet takes the words away', async ({ page }) => {
    await open(page, 'exhibition');
    await labelOn(page, 'west').focus();
    await page.keyboard.press('Enter');
    await expect(labelOn(page, 'west')).toHaveCount(0);
    expect(await hasStageFocus(page)).toBe(true);
  });
});
