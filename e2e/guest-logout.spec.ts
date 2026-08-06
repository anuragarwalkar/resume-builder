import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { createResumeFromDashboard } from './helpers/actions';

test.describe('Guest Logout', () => {
  test('clearing data and exiting', async ({ guestPage }) => {
    // Create new resume
    await createResumeFromDashboard(guestPage);
    
    // Open user menu
    await guestPage.locator(SEL.USER_MENU_BTN).click();
    
    // Handle the confirmation dialog
    guestPage.once('dialog', dialog => dialog.accept());
    
    // Click clear data with force to prevent DOM detachment during menu animation/re-render
    await guestPage.locator(SEL.CLEAR_DATA_BTN).click({ force: true });
    
    // Wait for redirect to marketing page
    await guestPage.waitForURL('/');
    
    // Verify GET STARTED is visible
    await expect(guestPage.locator(SEL.GET_STARTED_BTN)).toBeVisible();
    
    // Try to go back to dashboard directly
    await guestPage.goto('/dashboard');
    
    // Verify login modal appears because data is cleared
    await expect(guestPage.locator(SEL.SKIP_LOGIN_BTN)).toBeVisible();
  });
});
