import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';

test.describe('Accessibility & Keyboard Navigation', () => {
  test('interactive toolbar elements and modals are keyboard navigable and properly structured', async ({ editorPage }) => {
    // Focus settings button directly or navigate via Tab key
    const settingsBtn = editorPage.locator(SEL.SETTINGS_BTN).first();
    await settingsBtn.focus();
    await expect(settingsBtn).toBeFocused();

    // Trigger modal via Enter key
    await editorPage.keyboard.press('Enter');
    
    // Ensure modal dialog opens with semantic role structure
    const modalDialog = editorPage.locator('div[role="dialog"]').first();
    await expect(modalDialog).toBeVisible();

    // Escape key dismisses dialog
    await editorPage.keyboard.press('Escape');
    await expect(modalDialog).not.toBeVisible();
  });
});
