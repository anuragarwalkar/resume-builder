import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';

test.describe('Editor Personal Section', () => {
  test('typing personal info updates preview', async ({ guestPage }) => {
    // Create new resume
    await guestPage.locator(SEL.CREATE_RESUME_BTN).click();
    await guestPage.waitForURL('**/edit/default');
    
    // Ensure we are on the Personal Info section
    await guestPage.locator(SEL.NAV_PERSONAL).click();
    
    // Clear and fill name
    const nameInput = guestPage.locator(SEL.PERSONAL_NAME_INPUT);
    await nameInput.fill('John Doe QA');
    
    // Fill title
    const titleInput = guestPage.locator(SEL.PERSONAL_TITLE_INPUT);
    await titleInput.fill('Test Automation Engineer');
    
    // Verify preview reflects changes
    const preview = guestPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('John Doe QA');
    await expect(preview).toContainText('Test Automation Engineer');
  });
});
