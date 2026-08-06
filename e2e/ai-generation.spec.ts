import { test, expect } from './fixtures/test-fixtures';
import { SEL } from './helpers/selectors';
import { mockAIEndpoint } from './helpers/actions';

test.describe('AI Resume Generation Flow', () => {
  test('can use the supercharge modal to generate a resume via AI', async ({ guestPage }) => {
    // 1. Create a new resume from the dashboard
    await guestPage.locator(SEL.CREATE_RESUME_BTN).first().click();
    await guestPage.waitForURL('**/edit/*');

    // 2. The "Supercharge Your Resume" modal should appear
    const aiGenerateBtn = guestPage.getByRole('button', { name: /Generate from AI/i });
    await aiGenerateBtn.waitFor({ state: 'visible', timeout: 5000 });
    
    // 3. Mock the AI endpoint to return a valid JSON string
    const mockResumeData = JSON.stringify({
      personal: {
        name: "AI Generated Pro",
        title: "Future AI Engineer"
      }
    });
    
    // We wrap it in markdown JSON block because that's what the AI usually outputs
    const mockAiResponse = { content: '```json\n' + mockResumeData + '\n```' };
    await mockAIEndpoint(guestPage, mockAiResponse);

    // 4. Click "Generate from AI" which opens the main AI Resume Modal
    await aiGenerateBtn.click();

    // 5. Verify the AI Resume Modal opens
    await expect(guestPage.getByText('Generate Resume with AI')).toBeVisible();

    // 6. Fill in the prompt
    const promptTextarea = guestPage.getByPlaceholder(/e\.g\. I am a software engineer/i);
    await promptTextarea.fill('Make me a cool AI engineer resume');

    // 7. Click Generate
    const generateBtn = guestPage.getByRole('button', { name: 'Generate', exact: true });
    await generateBtn.click();

    // 8. Wait for the success state
    await expect(guestPage.getByText('Resume Successfully Updated!')).toBeVisible({ timeout: 10000 });

    // 9. Verify that the AI generated data is in the preview
    const preview = guestPage.locator(SEL.RESUME_PREVIEW);
    await expect(preview).toContainText('AI Generated Pro');
    await expect(preview).toContainText('Future AI Engineer');
  });
});
