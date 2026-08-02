import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { createResumeFromDashboard } from './helpers/actions';

test.describe('Guest Authentication & Onboarding Flow', () => {
  test('guest onboarding transitions to dashboard and sets profile name', async ({ guestPage }) => {
    // Verified via fixture landing on dashboard
    await expect(guestPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();

    // Verify creating resume auto-populates the guest name
    await createResumeFromDashboard(guestPage);
    await expect(guestPage.locator(SEL.PERSONAL_NAME_INPUT)).toHaveValue('E2E Guest User');
  });

  test('direct access to dashboard without session triggers login/guest prompt', async ({ page }) => {
    await page.goto('/dashboard');
    // Expect login modal with 'Skip for now' or Google sign-in
    await expect(page.locator(SEL.SKIP_LOGIN_BTN)).toBeVisible();
  });

  test('direct access to edit without session redirects to dashboard/prompt', async ({ page }) => {
    await page.goto('/edit');
    // Should automatically redirect or present login dialog
    await expect(page.locator(SEL.SKIP_LOGIN_BTN)).toBeVisible();
  });
});
