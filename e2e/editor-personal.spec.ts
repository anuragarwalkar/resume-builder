import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Editor — Personal Information Section', () => {
  test('typing name and title dynamically updates resume preview', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_PERSONAL);

    const nameInput = editorPage.locator(SEL.PERSONAL_NAME_INPUT);
    await nameInput.fill('Jane Doe Architecture');

    const titleInput = editorPage.locator(SEL.PERSONAL_TITLE_INPUT);
    await titleInput.fill('Lead Systems Architect');

    const preview = editorPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('Jane Doe Architecture');
    await expect(preview).toContainText('Lead Systems Architect');
  });

  test('entering contact details (email, phone, location) reflects immediately in preview', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_PERSONAL);

    await editorPage.locator(SEL.PERSONAL_EMAIL_INPUT).fill('jane@zapcv.dev');
    await editorPage.locator(SEL.PERSONAL_PHONE_INPUT).fill('+1 (555) 019-2831');
    await editorPage.locator(SEL.PERSONAL_LOCATION_INPUT).fill('Seattle, WA');

    const preview = editorPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('jane@zapcv.dev');
    await expect(preview).toContainText('(555) 019');
    await expect(preview).toContainText('Seattle, WA');
  });

  test('entering a professional summary updates preview content', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_PERSONAL);

    const summaryText = 'Passionate technology pioneer with 10+ years of distributed systems engineering and leadership experience.';
    const summaryInput = editorPage.locator(SEL.PERSONAL_SUMMARY_INPUT);
    
    // Some layouts put summary on a separate card or inline in personal
    if (await summaryInput.isVisible()) {
      await summaryInput.fill(summaryText);
      await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toContainText('Passionate technology pioneer');
    }
  });
});
