import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { navigateToSection } from './helpers/actions';

test.describe('Editor — Certifications Section', () => {
  test('can add a certification with name and issuing agency', async ({ editorPage }) => {
    await navigateToSection(editorPage, SEL.NAV_CERTIFICATIONS);
    await editorPage.locator(SEL.ADD_CERT_BTN).click();

    await editorPage.locator(SEL.CERT_NAME_INPUT).first().fill('Certified Playwright Professional');
    await editorPage.locator(SEL.CERT_ISSUER_INPUT).first().fill('Modern Testing Guild');

    const preview = editorPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('Certified Playwright Professional');
    await expect(preview).toContainText('Modern Testing Guild');
  });
});
