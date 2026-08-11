import { test, expect } from '@playwright/test';
import { SEL } from './helpers/selectors';

test.describe('Marketing Page Features & Layout', () => {
  test('renders hero section and call-to-action correctly', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('text=Your Winning Resume,')).toBeVisible();
    await expect(page.locator(SEL.GET_STARTED_BTN).first()).toBeVisible();
  });

  test('cycles theme mode via navbar theme button', async ({ page }) => {
    await page.goto('/');
    const themeBtn = page.locator(SEL.THEME_TOGGLE_BTN).first();
    await expect(themeBtn).toBeVisible();
    
    // Check title attribute updates as theme cycles
    const initialTitle = await themeBtn.getAttribute('title') || '';
    await themeBtn.click();
    await expect(themeBtn).not.toHaveAttribute('title', initialTitle);
  });

  test('maintains responsive layout without breaking on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    
    // CTA and Logo should still be readily accessible without overflow issues
    await expect(page.locator('text=zapCV').first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator(SEL.GET_STARTED_BTN).first()).toBeVisible({ timeout: 15000 });
  });
});
