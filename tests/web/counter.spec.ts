import { expect, test } from '@playwright/test';

test.describe('Counter (web)', () => {
  test('increments, decrements, and resets correctly', async ({ page }) => {
    await page.goto('/');

    const counterValue = page.getByTestId('counter-value');
    await expect(counterValue).toBeVisible();
    await expect(counterValue).toHaveText('0');

    // Reset should be hidden initially
    await expect(page.getByTestId('counter-reset')).toBeHidden();

    // Increment 3 times
    const plus = page.getByTestId('counter-plus');
    await plus.click();
    await plus.click();
    await plus.click();
    await expect(counterValue).toHaveText('3');

    // Decrement once
    await page.getByTestId('counter-minus').click();
    await expect(counterValue).toHaveText('2');

    // Reset is now visible and resets to 0
    const reset = page.getByTestId('counter-reset');
    await expect(reset).toBeVisible();
    await reset.click();
    await expect(counterValue).toHaveText('0');

    // Reset hides again at 0
    await expect(page.getByTestId('counter-reset')).toBeHidden();
  });

  test('decrement is clamped at 0', async ({ page }) => {
    await page.goto('/');

    const counterValue = page.getByTestId('counter-value');
    await expect(counterValue).toHaveText('0');

    // Try to decrement when already at 0 — should stay at 0
    const minus = page.getByTestId('counter-minus');
    await minus.click({ force: true });
    await expect(counterValue).toHaveText('0');
  });
});
