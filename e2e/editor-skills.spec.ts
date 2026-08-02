import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Editor — Skills Section', () => {
  test('can add skill items with names and categories to resume preview', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_SKILLS);
    
    // Click Add button to create a new skill row under the selected category
    const addBtn = editorPage.locator(SEL.ADD_SKILL_BTN).first();
    await expect(addBtn).toBeVisible();
    await addBtn.click();

    // Verify skill input appears and enter a skill name
    const nameInput = editorPage.locator(SEL.SKILL_NAME_INPUT).first();
    await expect(nameInput).toBeVisible();
    await nameInput.fill('Playwright E2E Automation');

    // Verify skill name appears in the live resume preview
    const preview = editorPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('Playwright E2E Automation');
  });
});
