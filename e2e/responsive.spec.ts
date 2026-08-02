import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { switchMode } from './helpers/actions';

test.describe('Responsive Layout (Mobile & Tablet Viewports)', () => {
  test('adapts editor interface neatly on smartphone screen (375x812)', async ({ editorPage }) => {
    await editorPage.setViewportSize({ width: 375, height: 812 });

    // In mobile mode, mode switcher should remain easily accessible
    await expect(editorPage.locator(SEL.MODE_EDITOR)).toBeVisible();
    await expect(editorPage.locator(SEL.MODE_RESUME)).toBeVisible();

    // Switching back and forth should toggle view without visual overlap crashes
    await switchMode(editorPage, SEL.MODE_RESUME);
    await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();

    await switchMode(editorPage, SEL.MODE_EDITOR);
    await expect(editorPage.locator(SEL.NAV_PERSONAL)).toBeVisible();
  });

  test('renders balanced split-screen or tablet controls on iPad screen (768x1024)', async ({ editorPage }) => {
    await editorPage.setViewportSize({ width: 768, height: 1024 });

    // Verify main interactive regions function properly at tablet breakpoints
    await expect(editorPage.locator(SEL.NAV_PERSONAL)).toBeVisible();
    await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
  });
});
