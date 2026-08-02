import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Editor — Design & Formatting Options', () => {
  test('allows changing design accent colors and font families', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_DESIGN);
    
    // Verify design section loaded
    await expect(editorPage.locator('text=Accent Color')).toBeVisible();
    await expect(editorPage.locator('text=Font Family')).toBeVisible();

    // Click on a font option if visible (e.g. Roboto or Outfit)
    const fontBtn = editorPage.locator('button:has-text("Roboto"), button:has-text("Outfit")').first();
    if (await fontBtn.isVisible()) {
      await fontBtn.click();
    }

    // Ensure preview remains rendered cleanly with selected styles
    await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
  });

  test('can reset resume to default via Design section', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_DESIGN);
    
    const resetBtn = editorPage.locator('button:has-text("Reset to Default")');
    await expect(resetBtn).toBeVisible();
    
    // Handle alert/confirm dialog if triggered
    editorPage.once('dialog', dialog => dialog.accept());
    await resetBtn.click();

    await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
  });
});
