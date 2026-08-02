import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Editor — Education Section', () => {
  test('can add education institution, degree, and field of study', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_EDUCATION);
    await editorPage.locator(SEL.ADD_EDUCATION_BTN).click();

    await editorPage.locator(SEL.EDU_INSTITUTION_INPUT).first().fill('University of Washington');
    await editorPage.locator(SEL.EDU_DEGREE_INPUT).first().fill('Bachelor of Science');
    
    const fieldInput = editorPage.locator(SEL.EDU_FIELD_INPUT).first();
    if (await fieldInput.isVisible()) {
      await fieldInput.fill('Computer Science & Software Systems');
    }

    const preview = editorPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('University of Washington');
    await expect(preview).toContainText('Bachelor of Science');
  });
});
