import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';

test.describe('Share Modal & Public URL Creation', () => {
  test('guest user clicking Share is prompted to sign in via alert dialog', async ({ editorPage }) => {
    let alertMessage = '';
    editorPage.on('dialog', async (dialog) => {
      alertMessage = dialog.message();
      await dialog.accept();
    });

    const shareBtn = editorPage.locator(SEL.SHARE_BTN).first();
    await expect(shareBtn).toBeVisible();
    await shareBtn.click();

    expect(alertMessage).toContain('Please login to share your resume');
  });

  test('authenticated user can check availability and generate a live custom share URL', async ({ authEditorPage }) => {
    const shareBtn = authEditorPage.locator(SEL.SHARE_BTN).first();
    await expect(shareBtn).toBeVisible();
    await shareBtn.click();

    // Verify authenticated share view loaded
    const input = authEditorPage.locator('input[placeholder="your-name"]').first();
    await expect(input).toBeVisible();

    // Enter test slug
    await input.fill('e2e-pro-candidate');

    // Wait for availability confirmation from our E2E mock layer
    await expect(authEditorPage.locator('text=Available!')).toBeVisible({ timeout: 5000 });

    // Click Create Link
    const createBtn = authEditorPage.locator('button:has-text("Create Link")');
    await expect(createBtn).toBeEnabled();
    await createBtn.click();

    // Verify share button switches to "Copied!" after link creation
    await expect(authEditorPage.locator('text=Copied!')).toBeVisible({ timeout: 5000 });
  });
});
