import { expect, test } from '@playwright/test';

// Placeholder visual test that proves the harness end to end. It is replaced
// by the sealed-demo-still comparisons as each sheet is ported.
test.describe('placeholder page', () => {
  test('matches its baseline', async ({ page }) => {
    await page.goto('/');
    // The labels appear once the shell has started.
    await expect(page.getByRole('button', { name: /north edge$/ })).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await expect(page).toHaveScreenshot('placeholder.png');
  });
});
