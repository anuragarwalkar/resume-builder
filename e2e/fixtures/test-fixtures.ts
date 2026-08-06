import { test as base, type Page } from '@playwright/test';
import { SEL } from '../helpers/selectors';
import { createResumeFromDashboard } from '../helpers/actions';

type AppFixtures = {
  guestPage: Page;
  editorPage: Page;
  authUserPage: Page;
  authEditorPage: Page;
};

export const test = base.extend<AppFixtures>({
  // Guest onboarding flow landing on Dashboard
  guestPage: async ({ page }, use) => {
    await page.addInitScript(() => {
      (window as any).__E2E_MODE__ = true;
    });
    
    await page.goto('/');
    await page.locator(SEL.GET_STARTED_BTN).click();
    await page.locator(SEL.SKIP_LOGIN_BTN).click();
    
    await page.locator(SEL.GUEST_NAME_INPUT).fill('E2E Guest User');
    await page.locator(SEL.GUEST_AGE_SELECT).selectOption('25-34');
    await page.locator(SEL.GUEST_PROFESSION_INPUT).fill('QA Engineer');
    
    await page.locator(SEL.GUEST_CONTINUE_BTN).click();
    await page.waitForSelector(SEL.DASHBOARD_TITLE);

    await use(page);
    
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  },

  // Guest flow directly inside Editor with a newly created resume
  editorPage: async ({ guestPage }, use) => {
    await createResumeFromDashboard(guestPage);
    await use(guestPage);
  },

  // Simulated Google Authenticated User landing on Dashboard
  authUserPage: async ({ page }, use) => {
    await page.addInitScript(() => {
      (window as any).__E2E_MODE__ = true;
      localStorage.setItem('E2E_MOCK_USER', JSON.stringify({
        uid: 'e2e-auth-uid-100',
        displayName: 'E2E Authenticated Pro',
        email: 'pro.tester@zapcv.dev',
        photoURL: 'https://example.com/avatar.png'
      }));
      if (!localStorage.getItem('E2E_FIRESTORE_DB')) {
        localStorage.setItem('E2E_FIRESTORE_DB', JSON.stringify({
          resumes: {},
          publicLinks: {},
          preferences: { tourCompleted: true, updatedAt: Date.now() }
        }));
      }
    });

    await page.goto('/dashboard');
    await page.waitForSelector(SEL.DASHBOARD_TITLE);

    await use(page);

    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  },

  // Authenticated User directly inside Editor
  authEditorPage: async ({ authUserPage }, use) => {
    await createResumeFromDashboard(authUserPage);
    await use(authUserPage);
  }
});

export { expect } from '@playwright/test';
