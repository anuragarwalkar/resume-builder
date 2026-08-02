import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { switchMode, fillPersonalInfo } from './helpers/actions';

test.describe('Portfolio Web View Mode', () => {
  test('renders interactive portfolio website with hero and section data', async ({ editorPage }) => {
    // Fill sample personal data
    await fillPersonalInfo(editorPage, {
      name: 'Portfolio Star Candidate',
      title: 'VP of Engineering & DevOps',
      email: 'star@zapcv.dev'
    });

    // Switch to Portfolio mode
    await switchMode(editorPage, SEL.MODE_PORTFOLIO);

    // Verify hero banner displays user identity
    await expect(editorPage.locator('text=Portfolio Star Candidate').first()).toBeVisible();
    await expect(editorPage.locator('text=VP of Engineering & DevOps').first()).toBeVisible();

    // Verify contact email or links show up in portfolio footer/sections
    await expect(editorPage.locator('text=star@zapcv.dev').first()).toBeVisible();
  });
});
