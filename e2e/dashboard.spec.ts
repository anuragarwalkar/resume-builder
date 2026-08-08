import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { createResumeFromDashboard } from './helpers/actions';

test.describe('Dashboard & Resume Management (Authenticated)', () => {
  test('displays initial dashboard and creates first resume', async ({ authUserPage }) => {
    // Check dashboard heading
    await expect(authUserPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();
    await expect(authUserPage.locator(SEL.CREATE_RESUME_BTN).first()).toBeVisible();

    // Create resume
    await createResumeFromDashboard(authUserPage);
    
    // Check URL contains /edit/ and preview is ready
    await expect(authUserPage).toHaveURL(/.*\/edit\/.+/);
    await expect(authUserPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
  });

  test('created resume appears in dashboard list upon return', async ({ authUserPage }) => {
    // Create first resume
    await createResumeFromDashboard(authUserPage);
    
    // Navigate back to dashboard via Logo link or direct URL
    await authUserPage.goto('/dashboard');
    await expect(authUserPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();

    // Ensure resume card or link is listed on dashboard
    await expect(authUserPage.locator('a[href^="/edit/"]').first()).toBeVisible();
  });

  test('supports creating multiple resumes for an authenticated user', async ({ authUserPage }) => {
    // Create resume 1
    await createResumeFromDashboard(authUserPage);
    
    // Return and create resume 2
    await authUserPage.goto('/dashboard');
    await createResumeFromDashboard(authUserPage);
    
    // Check resume switcher dropdown exists in toolbar (indicates multiple resumes)
    await expect(authUserPage.locator('div[data-tour-step="resume-switcher"]').first()).toBeVisible();
  });

  test('allows duplicating a resume via 3-dots menu on dashboard', async ({ authUserPage }) => {
    // Create first resume
    await createResumeFromDashboard(authUserPage);

    // Return to dashboard
    await authUserPage.goto('/dashboard');
    await expect(authUserPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();

    // Click on 3-dot menu button
    const moreBtn = authUserPage.locator('button[title="More actions"]').first();
    await expect(moreBtn).toBeAttached();
    await moreBtn.click();

    // Click Duplicate
    const duplicateBtn = authUserPage.locator('button:has-text("Duplicate")').first();
    await expect(duplicateBtn).toBeVisible();
    await duplicateBtn.click();

    // Ensure a resume copy appears in the list
    await expect(authUserPage.locator('h3:has-text("(Copy)")').first()).toBeVisible();
  });

  test('allows renaming a resume via 3-dots menu modal on dashboard', async ({ authUserPage }) => {
    // Create first resume
    await createResumeFromDashboard(authUserPage);

    // Return to dashboard
    await authUserPage.goto('/dashboard');
    await expect(authUserPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();

    // Open 3-dot menu for first resume card
    const moreBtn = authUserPage.locator('button[title="More actions"]').first();
    await expect(moreBtn).toBeAttached();
    await moreBtn.click();

    // Open rename modal
    const renameBtn = authUserPage.locator('button:has-text("Rename")').first();
    await expect(renameBtn).toBeVisible();
    await renameBtn.click();

    const modalTitle = authUserPage.locator('h3:has-text("Rename Resume")');
    await expect(modalTitle).toBeVisible();

    const newTitle = `Renamed Resume ${Date.now()}`;
    const titleInput = authUserPage.getByLabel('Resume name');
    await titleInput.fill(newTitle);

    const saveBtn = authUserPage.locator('button:has-text("Save Name")').first();
    await expect(saveBtn).toBeVisible();
    await saveBtn.click();

    await expect(modalTitle).not.toBeVisible();
    await expect(authUserPage.locator(`h3:has-text("${newTitle}")`).first()).toBeVisible();
  });

  test('opens custom delete confirmation modal and allows canceling deletion', async ({ authUserPage }) => {
    // Create first resume
    await createResumeFromDashboard(authUserPage);

    // Return to dashboard
    await authUserPage.goto('/dashboard');
    await expect(authUserPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();

    // Click on 3-dot menu button
    const moreBtn = authUserPage.locator('button[title="More actions"]').first();
    await expect(moreBtn).toBeAttached();
    await moreBtn.click();

    // Click Delete to trigger custom modal
    const deleteBtn = authUserPage.locator('button:has-text("Delete")').first();
    await expect(deleteBtn).toBeVisible();
    await deleteBtn.click();

    // Verify custom modal opens
    const modalTitle = authUserPage.locator('h3:has-text("Delete Resume?")');
    await expect(modalTitle).toBeVisible();

    // Click Cancel button in modal
    const cancelBtn = authUserPage.locator('button:has-text("Cancel")').first();
    await expect(cancelBtn).toBeVisible();
    await cancelBtn.click();

    // Verify modal closes and resume still remains on dashboard
    await expect(modalTitle).not.toBeVisible();
    await expect(authUserPage.locator('a[href^="/edit/"]').first()).toBeVisible();
  });

  test('allows deleting a resume via custom delete confirmation modal', async ({ authUserPage }) => {
    // Create first resume
    await createResumeFromDashboard(authUserPage);

    // Return to dashboard
    await authUserPage.goto('/dashboard');
    await expect(authUserPage.locator(SEL.DASHBOARD_TITLE)).toBeVisible();

    // Click on 3-dot menu button
    const moreBtn = authUserPage.locator('button[title="More actions"]').first();
    await expect(moreBtn).toBeAttached();
    await moreBtn.click();

    // Click Delete to trigger custom modal
    const deleteBtn = authUserPage.locator('button:has-text("Delete")').first();
    await expect(deleteBtn).toBeVisible();
    await deleteBtn.click();

    // Verify custom modal opens and click Delete Resume
    const modalTitle = authUserPage.locator('h3:has-text("Delete Resume?")');
    await expect(modalTitle).toBeVisible();

    const confirmBtn = authUserPage.locator('button:has-text("Delete Resume")').first();
    await expect(confirmBtn).toBeVisible();
    await confirmBtn.click();

    // Verify modal closes after successful deletion
    await expect(modalTitle).not.toBeVisible();
  });
});

