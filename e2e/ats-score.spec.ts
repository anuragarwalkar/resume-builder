import { test, expect } from './fixtures/test-fixtures';
import { mockAIEndpoint } from './helpers/actions';

test.describe('ATS Analyzer & Score Panel', () => {
  test('opens ATS panel and calculates real-time ATS optimization score', async ({ editorPage }) => {
    // Intercept and mock any external AI LLM calls
    await mockAIEndpoint(editorPage, { content: '### Summary\nConsider adding quantitative metrics to impact statements.' });

    // Open ATS Score Panel from design toolbar
    const atsBtn = editorPage.locator('button[title="ATS Score Analysis"]').first();
    await expect(atsBtn).toBeVisible();
    await atsBtn.click();

    // Verify panel opened
    const heading = editorPage.locator('text=ATS Analyzer').first();
    await expect(heading).toBeVisible();

    // Trigger analysis
    const analyzeBtn = editorPage.locator('button:has-text("Analyze Now"), button:has-text("Re-analyze")').first();
    if (await analyzeBtn.isVisible() && await analyzeBtn.isEnabled()) {
      await analyzeBtn.click();
    }

    // Check overall score is presented (e.g., numeric % or grade)
    await expect(editorPage.locator('text=/\\d+%/').first()).toBeVisible({ timeout: 5000 });
  });
});
