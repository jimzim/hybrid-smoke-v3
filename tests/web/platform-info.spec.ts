import { expect, test } from '@playwright/test';

test.describe('Platform info (web)', () => {
  test('shows web platform info and hides native-only rows', async ({ page }) => {
    await page.goto('/');

    const platformOs = page.getByTestId('platform-os');
    await expect(platformOs).toBeVisible();
    await expect(platformOs).toHaveText('web');

    const platformScreen = page.getByTestId('platform-screen');
    await expect(platformScreen).toBeVisible();
    await expect(platformScreen).toContainText('×');

    // Native-only rows must NOT render on web
    await expect(page.getByTestId('platform-version')).toHaveCount(0);
    await expect(page.getByTestId('platform-insets')).toHaveCount(0);
  });
});
