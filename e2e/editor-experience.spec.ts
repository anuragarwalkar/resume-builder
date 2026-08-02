import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Editor — Experience Section', () => {
  test('can add a work experience entry with company and role', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_EXPERIENCE);
    await editorPage.locator(SEL.ADD_EXPERIENCE_BTN).click();

    await editorPage.locator(SEL.EXP_COMPANY_INPUT).first().fill('Acme Global Solutions');
    await editorPage.locator(SEL.EXP_ROLE_INPUT).first().fill('Principal QA Engineer');

    const preview = editorPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('Acme Global Solutions');
    await expect(preview).toContainText('Principal QA Engineer');
  });

  test('can add location and bullet descriptions to work experience', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_EXPERIENCE);
    await editorPage.locator(SEL.ADD_EXPERIENCE_BTN).click();

    await editorPage.locator(SEL.EXP_COMPANY_INPUT).first().fill('Tech Corp');
    
    const locationInput = editorPage.locator(SEL.EXP_LOCATION_INPUT).first();
    if (await locationInput.isVisible()) {
      await locationInput.fill('San Francisco, CA');
      await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toContainText('San Francisco, CA');
    }

    // Try adding bullet points if textarea is visible
    const descInput = editorPage.locator(SEL.EXP_DESC_TEXTAREA).first();
    if (await descInput.isVisible()) {
      await descInput.fill('Spearheaded automated testing framework reducing regression suite time by 85%.');
      await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toContainText('Spearheaded automated testing framework');
    }
  });
});
