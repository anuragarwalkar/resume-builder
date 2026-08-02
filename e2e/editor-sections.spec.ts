import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';

test.describe('Editor Sections', () => {
  test('can add a work experience entry', async ({ guestPage }) => {
    // Create new resume
    await guestPage.locator(SEL.CREATE_RESUME_BTN).click();
    await guestPage.waitForURL('**/edit/default');
    
    // Navigate to Experience section
    await guestPage.locator(SEL.NAV_EXPERIENCE).click();
    
    // Add experience
    await guestPage.locator(SEL.ADD_EXPERIENCE_BTN).click();
    
    // Fill company and role
    await guestPage.locator(SEL.EXP_COMPANY_INPUT).first().fill('Acme Corp');
    await guestPage.locator(SEL.EXP_ROLE_INPUT).first().fill('Senior Tester');
    
    // Verify preview
    const preview = guestPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('Acme Corp');
    await expect(preview).toContainText('Senior Tester');
  });
});
