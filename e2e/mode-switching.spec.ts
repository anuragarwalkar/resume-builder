import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';

test.describe('Mode Switching', () => {
  test('switch between editor, preview, and portfolio modes', async ({ guestPage }) => {
    // Create new resume
    await guestPage.locator(SEL.CREATE_RESUME_BTN).click();
    await guestPage.waitForURL('**/edit/default');
    
    // Type something in editor
    await guestPage.locator(SEL.PERSONAL_NAME_INPUT).fill('Mode Switcher');
    
    // Switch to Resume Preview mode
    await guestPage.locator(SEL.MODE_RESUME).click();
    // Verify editor is gone and full preview is visible
    await expect(guestPage.locator(SEL.NAV_PERSONAL)).not.toBeVisible();
    await expect(guestPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
    await expect(guestPage.locator(SEL.RESUME_PREVIEW)).toContainText('Mode Switcher');
    
    // Switch to Portfolio mode
    await guestPage.locator(SEL.MODE_PORTFOLIO).click();
    // Wait for portfolio to render (check for some text or timeline)
    await expect(guestPage.locator('text=Mode Switcher').first()).toBeVisible();
    
    // Switch back to Editor mode
    await guestPage.locator(SEL.MODE_EDITOR).click();
    await expect(guestPage.locator(SEL.NAV_PERSONAL)).toBeVisible();
  });
});
