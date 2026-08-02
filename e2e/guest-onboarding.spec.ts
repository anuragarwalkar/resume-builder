import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';

test.describe('Guest Onboarding', () => {
  test('complete guest flow and create new resume', async ({ guestPage }) => {
    // guestPage fixture handles the onboarding.
    // We should be on the dashboard now.
    await expect(guestPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();
    
    // Create new resume
    await guestPage.locator(SEL.CREATE_RESUME_BTN).click();
    
    // Wait for the editor to load (URL should be /edit/default for guest)
    await guestPage.waitForURL('**/edit/default');
    
    // Verify Editor mode is active
    await expect(guestPage.locator(SEL.MODE_EDITOR)).toBeVisible();
    
    // Verify the resume preview is visible
    await expect(guestPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
    
    // Verify the guest name is pre-filled in the editor
    await expect(guestPage.locator(SEL.PERSONAL_NAME_INPUT)).toHaveValue('E2E Guest User');
  });
});
