import { test, expect } from '@playwright/test';

test.describe('Public Shared Resume / Portfolio View (/s/:id)', () => {
  test('renders public portfolio page from custom share link', async ({ page }) => {
    // Inject mock E2E storage containing a shared public link
    await page.addInitScript(() => {
      localStorage.setItem('E2E_MOCK_USER', JSON.stringify({ uid: 'e2e-owner' }));
      localStorage.setItem('E2E_FIRESTORE_DB', JSON.stringify({
        resumes: {
          'res-100': {
            meta: { id: 'res-100', title: 'Public Demo Resume', updatedAt: Date.now() },
            data: {
              personal: { 
                name: 'Alex Public Star', 
                title: 'Global Open Source Fellow', 
                email: 'alex@public-star.dev',
                phone: '555-0199',
                location: 'Austin, TX',
                summary: 'Experienced creator in scalable public architectures.' 
              },
              experience: [],
              education: [],
              skills: [],
              projects: [],
              certifications: [],
              themeColor: '#6366f1',
              fontFamily: 'Inter',
              template: 'modern'
            }
          }
        },
        publicLinks: {
          'demo-link': { uid: 'e2e-owner', resumeId: 'res-100' }
        },
        preferences: {}
      }));
    });

    await page.goto('/s/demo-link');

    // Verify user data is presented on public page
    await expect(page.locator('text=Alex Public Star').first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Global Open Source Fellow').first()).toBeVisible();
  });
});
