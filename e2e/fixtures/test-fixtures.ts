import { test as base } from '@playwright/test';
import { SEL } from '../helpers/selectors';

type GuestFixtures = {
  guestPage: import('@playwright/test').Page;
};

export const test = base.extend<GuestFixtures>({
  // A fixture that navigates to the app and completes the guest onboarding flow
  guestPage: async ({ page }, use) => {
    // 1. Go to homepage
    await page.goto('/');
    
    // 2. Click "Get Started"
    await page.locator(SEL.GET_STARTED_BTN).click();
    
    // 3. Skip login
    await page.locator(SEL.SKIP_LOGIN_BTN).click();
    
    // 4. Fill guest profile
    await page.locator(SEL.GUEST_NAME_INPUT).fill('E2E Guest User');
    await page.locator(SEL.GUEST_AGE_SELECT).selectOption('25-34');
    await page.locator(SEL.GUEST_PROFESSION_INPUT).fill('QA Engineer');
    
    // 5. Continue
    await page.locator(SEL.GUEST_CONTINUE_BTN).click();
    
    // 6. Wait for Dashboard
    await page.waitForSelector(SEL.DASHBOARD_TITLE);

    // Provide the page to the test
    await use(page);
    
    // Cleanup: Clear local storage after the test
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  },
});

export { expect } from '@playwright/test';
