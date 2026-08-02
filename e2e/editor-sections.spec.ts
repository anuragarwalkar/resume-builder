import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Editor — Custom Sections & Miscellaneous', () => {
  test('can navigate to custom sections editor and interact with custom fields', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_CUSTOM);
    
    // Check custom sections heading or add button appears
    await expect(editorPage.locator('text=Custom Sections').first()).toBeVisible();
    
    const addBtn = editorPage.locator('button:has-text("Add Section"), button:has-text("Add Custom Section")').first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
    }
  });
});
