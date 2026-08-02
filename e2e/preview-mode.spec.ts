import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { switchMode, fillPersonalInfo } from './helpers/actions';

test.describe('Resume Preview Mode & PDF Export', () => {
  test('displays full A4 resume preview without editor sidebar in Resume mode', async ({ editorPage }) => {
    // Fill test name
    await fillPersonalInfo(editorPage, { name: 'Preview Mode Tester', title: 'Senior Automation Analyst' });

    // Switch to Resume mode
    await switchMode(editorPage, SEL.MODE_RESUME);

    // Verify sidebar is hidden and full preview is prominently shown
    await expect(editorPage.locator(SEL.NAV_PERSONAL)).not.toBeVisible();
    await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toBeVisible();
    await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toContainText('Preview Mode Tester');
    await expect(editorPage.locator(SEL.RESUME_PREVIEW)).toContainText('Senior Automation Analyst');
  });

  test('executes real PDF export download and validates downloaded artifact', async ({ editorPage }) => {
    await fillPersonalInfo(editorPage, { name: 'PDF Download Tester' });

    // Trigger PDF download and intercept browser download event
    const [download] = await Promise.all([
      editorPage.waitForEvent('download', { timeout: 20000 }),
      editorPage.locator(SEL.DOWNLOAD_PDF_BTN).first().click()
    ]);

    // Validate filename extension and path creation
    const suggestedFilename = download.suggestedFilename();
    expect(suggestedFilename).toMatch(/\.pdf$/i);
    
    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy();
  });
});
