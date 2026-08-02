import { test, expect } from '@playwright/test';
import { SEL } from './helpers/selectors';

test.describe('Smoke Tests', () => {
  test('marketing page loads', async ({ page }) => {
    await page.goto('/');
    
    // Check for main headline
    await expect(page.locator('text=Your Winning Resume,')).toBeVisible();
    await expect(page.locator(SEL.GET_STARTED_BTN)).toBeVisible();
  });
});
