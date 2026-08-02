import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { createResumeFromDashboard } from './helpers/actions';

test.describe('Dashboard & Resume Management (Authenticated)', () => {
  test('displays initial dashboard and creates first resume', async ({ authUserPage }) => {
    // Check dashboard heading
    await expect(authUserPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();
    await expect(authUserPage.locator(SEL.CREATE_RESUME_BTN).first()).toBeVisible();

    // Create resume
    await createResumeFromDashboard(authUserPage);
    
    // Check URL contains /edit/ and preview is ready
    await expect(authUserPage).toHaveURL(/.*\/edit\/.+/);
    await expect(authUserPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
  });

  test('created resume appears in dashboard list upon return', async ({ authUserPage }) => {
    // Create first resume
    await createResumeFromDashboard(authUserPage);
    
    // Navigate back to dashboard via Logo link or direct URL
    await authUserPage.goto('/dashboard');
    await expect(authUserPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();

    // Ensure resume card or link is listed on dashboard
    await expect(authUserPage.locator('a[href^="/edit/"]').first()).toBeVisible();
  });

  test('supports creating multiple resumes for an authenticated user', async ({ authUserPage }) => {
    // Create resume 1
    await createResumeFromDashboard(authUserPage);
    
    // Return and create resume 2
    await authUserPage.goto('/dashboard');
    await createResumeFromDashboard(authUserPage);
    
    // Check resume switcher dropdown exists in toolbar (indicates multiple resumes)
    await expect(authUserPage.locator('div[data-tour-step="resume-switcher"]').first()).toBeVisible();
  });
});
