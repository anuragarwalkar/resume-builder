import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Layout Customization & Template Settings', () => {
  test('renders template selector and layout customizer controls without error', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_DESIGN);

    // Verify Template and Layout sections are displayed
    await expect(editorPage.locator('text=Template').first()).toBeVisible();
    await expect(editorPage.locator('text=Layout').first()).toBeVisible();

    // Try switching between Modern, Minimal, and Classic template styles
    const templateBtn = editorPage.locator('button:has-text("Modern"), button:has-text("Minimal")').first();
    if (await templateBtn.isVisible()) {
      await templateBtn.click();
      await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
    }
  });
});
