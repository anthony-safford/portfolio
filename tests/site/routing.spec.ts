import { expect, test, type Page } from '@playwright/test';

const sheets = [
  { path: '/', id: 'crossroads', name: 'Crossroads', title: 'Anthony Safford' },
  { path: '/workshop', id: 'workshop', name: 'Workshop', title: 'Work · Anthony Safford' },
  {
    path: '/guild-hall',
    id: 'guild-hall',
    name: 'Guild Hall',
    title: 'Consulting · Anthony Safford',
  },
  {
    path: '/exhibition',
    id: 'exhibition',
    name: 'Exhibition',
    title: 'Projects · Anthony Safford',
  },
  {
    path: '/drawing-room',
    id: 'drawing-room',
    name: 'Drawing Room',
    title: 'Contact · Anthony Safford',
  },
  {
    path: '/pumping-station',
    id: 'pumping-station',
    name: 'Pumping Station',
    title: 'How this site was made · Anthony Safford',
  },
] as const;

// One for each sheet that is mounted.
const headings = (page: Page) => page.locator('[data-placeholder]');

const countAnimations = (page: Page) => page.evaluate(() => document.getAnimations().length);

const countEntries = (page: Page) => page.evaluate(() => history.length);

// The labels appear once the shell has started.
async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator('#stage button:visible').first()).toBeVisible();
}

// Passes once the move is over, when the destination is the one sheet left.
async function expectRestingOn(page: Page, name: string): Promise<void> {
  await expect(headings(page)).toHaveText([name]);
  await expect.poll(() => countAnimations(page)).toBe(0);
}

test.describe('a page before any script', () => {
  test.use({ javaScriptEnabled: false });

  for (const { path, id, name, title } of sheets) {
    // [itest->req~route-prerendered-page~1]
    // [itest->req~route-title~1]
    test(`${path} is ${name}'s own page, drawn and titled`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('#stage')).toHaveAttribute('data-sheet', id);
      await expect(headings(page)).toBeVisible();
      await expect(headings(page)).toHaveText([name]);
      await expect(page).toHaveTitle(title);
    });
  }
});

test.describe('opening an address', () => {
  for (const { path, name } of sheets) {
    // [itest->req~route-deep-link-rests~1]
    test(`${path} rests on ${name} with no turn`, async ({ page }) => {
      await open(page, path);
      await expect(headings(page)).toHaveText([name]);
      expect(await countAnimations(page)).toBe(0);
    });
  }

  // [itest->req~route-deep-link-rests~1]
  test('takes no notice of a query or a fragment', async ({ page }) => {
    await open(page, '/workshop?from=card#foot');
    await expect(headings(page)).toHaveText(['Workshop']);
  });

  // [itest->req~shell-first-sheet-reuses-page~1]
  test('keeps what the page already holds, and draws nothing twice', async ({ page }) => {
    await page.addInitScript(() => {
      new MutationObserver((_records, observer) => {
        const drawn = document.querySelector('[data-placeholder]');
        if (drawn === null) return;
        Object.assign(window, { drawnByPage: drawn });
        observer.disconnect();
      }).observe(document, { childList: true, subtree: true });
    });
    await open(page, '/workshop');
    await page.waitForLoadState('networkidle');
    await expect(headings(page)).toHaveCount(1);
    const isKept = await page.evaluate(
      () =>
        (window as unknown as { drawnByPage: Element }).drawnByPage ===
        document.querySelector('[data-placeholder]'),
    );
    expect(isKept).toBe(true);
  });
});

test.describe('the address during travel', () => {
  // [itest->req~route-address-follows~2]
  // [itest->req~route-title~1]
  test('gains the destination as a turn begins, with its title', async ({ page }) => {
    await open(page, '/');
    const before = await countEntries(page);
    await page.keyboard.press('ArrowUp');
    await expect(page).toHaveURL('/exhibition');
    await expect(page).toHaveTitle('Projects · Anthony Safford');
    await expectRestingOn(page, 'Exhibition');
    expect(await countEntries(page)).toBe(before + 1);
  });

  // [itest->req~route-address-follows~2]
  test('gains nothing from a spin or a refusal', async ({ page }) => {
    await open(page, '/drawing-room');
    const before = await countEntries(page);
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => countAnimations(page)).toBeGreaterThan(0);
    await expect.poll(() => countAnimations(page), { timeout: 10_000 }).toBe(0);
    expect(await countEntries(page)).toBe(before);

    await open(page, '/workshop');
    const entries = await countEntries(page);
    await page.keyboard.press('ArrowUp');
    await expect.poll(() => countAnimations(page)).toBeGreaterThan(0);
    expect(await countEntries(page)).toBe(entries);
    await expect(page).toHaveURL('/workshop');
  });

  // [itest->req~route-back-arrives~1]
  // [itest->req~route-title~1]
  test('is followed by Back and Forward, which arrive', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('ArrowUp');
    await expectRestingOn(page, 'Exhibition');

    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page).toHaveTitle('Anthony Safford');
    await expectRestingOn(page, 'Crossroads');

    await page.goForward();
    await expect(page).toHaveURL('/exhibition');
    await expect(page).toHaveTitle('Projects · Anthony Safford');
    await expectRestingOn(page, 'Exhibition');
  });

  // [itest->req~route-back-mid-turn~1]
  test('lets Back in mid-turn return to the sheet being left', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('ArrowUp');
    await expect.poll(() => countAnimations(page)).toBeGreaterThan(0);
    await page.goBack();

    await expect(page).toHaveURL('/');
    await expectRestingOn(page, 'Crossroads');
    // Input is open again, and the cut turn never lands.
    await page.keyboard.press('ArrowRight');
    await expectRestingOn(page, 'Workshop');
  });
});

test.describe('an address that names no sheet', () => {
  for (const path of ['/nowhere', '/Workshop']) {
    // [itest->req~route-not-found~2]
    test(`${path} gets the not-found page, with a way back`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByText('There is no sheet at this address.')).toBeVisible();
      await expect(page.locator('#stage')).toHaveCount(0);
      await page.getByRole('link', { name: 'Go to Crossroads' }).click();
      await expect(page).toHaveURL('/');
    });
  }
});

// Anything that scrolls would take the arrow keys and swipes from the turn.
test('the stage keeps 16 to 9 in any window, and nothing scrolls', async ({ page }) => {
  await open(page, '/');
  for (const [width, height] of [
    [1600, 900],
    [1000, 900],
    [2000, 700],
    [1366, 657],
  ] as const) {
    await page.setViewportSize({ width, height });
    const box = await page.locator('#stage').boundingBox();
    expect((box?.width ?? 0) / (box?.height ?? 1)).toBeCloseTo(16 / 9, 2);
    const isScrollable = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth > root.clientWidth + 1 || root.scrollHeight > root.clientHeight + 1;
    });
    expect(isScrollable).toBe(false);
  }
});
