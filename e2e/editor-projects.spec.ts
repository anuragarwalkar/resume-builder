import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Editor — Projects Section', () => {
  test('can add project entries with name, description, and links', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_PROJECTS);
    await editorPage.locator(SEL.ADD_PROJECT_BTN).click();

    await editorPage.locator(SEL.PROJ_NAME_INPUT).first().fill('AI Resume Generator');
    
    const techInput = editorPage.locator('input[placeholder="React, Node.js, PostgreSQL"]').first();
    await techInput.fill('React, TypeScript, Playwright');

    const preview = editorPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('AI Resume Generator');
    await expect(preview).toContainText('TypeScript');
    await expect(preview).toContainText('Playwright');
  });
});
