import { test, expect } from '@playwright/test';

test.describe('Walking skeleton', () => {
  test('portal loads and shows login', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Banker Portal');
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  });
});
