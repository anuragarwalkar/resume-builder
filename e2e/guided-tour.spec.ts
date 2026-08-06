import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';

test.describe('Guided Welcome Tour', () => {
  test('can restart and dismiss interactive guided tour from settings', async ({ authEditorPage }) => {
    // Open settings modal
    await authEditorPage.locator(SEL.SETTINGS_BTN).first().click();
    
    // Find and click Restart Guided Tour
    const restartBtn = authEditorPage.locator('button:has-text("Restart Guided Tour")');
    await expect(restartBtn).toBeVisible();
    await restartBtn.click();

    // Wait for settings modal to completely close
    const modalTitle = authEditorPage.locator('h2:has-text("Settings")');
    await expect(modalTitle).not.toBeVisible();

    // Verify step counter is presented in tour overlay
    const stepIndicator = authEditorPage.locator('text=/Step 1 of \\d+/').first();
    await expect(stepIndicator).toBeVisible({ timeout: 10000 });

    // Click Skip Tour button to dismiss
    const skipBtn = authEditorPage.locator('button:has-text("Skip Tour"), button[title="Skip Tour"]').first();
    await expect(skipBtn).toBeVisible({ timeout: 10000 });
    
    // Use evaluate to bypass any DOM detachment / animation stability issues from Joyride
    await authEditorPage.evaluate(() => {
      const btn = document.querySelector('button[title="Skip Tour"]') as HTMLButtonElement || 
                  Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Skip Tour'));
      if (btn) btn.click();
    });

    // Verify tour dismissed and editor normal view active
    await expect(stepIndicator).not.toBeVisible();
  });
});
