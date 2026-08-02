import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';

test.describe('Settings & AI Configurations Modal', () => {
  test('opens settings modal and switches between General and AI Models tabs', async ({ editorPage }) => {
    const settingsBtn = editorPage.locator(SEL.SETTINGS_BTN).first();
    await expect(settingsBtn).toBeVisible();
    await settingsBtn.click();

    // Verify modal rendered General Settings by default
    const modal = editorPage.locator('text=General Settings').first();
    await expect(modal).toBeVisible();

    // Switch to AI Models tab
    const aiModelsTab = editorPage.locator('button:has-text("AI Models")');
    await aiModelsTab.click();
    
    // Verify AI Provider configurations or heading are displayed
    await expect(editorPage.locator('text=Providers').first()).toBeVisible();

    // Press Escape to dismiss modal
    await editorPage.keyboard.press('Escape');
    await expect(editorPage.locator('text=General Settings')).not.toBeVisible();
  });
});
