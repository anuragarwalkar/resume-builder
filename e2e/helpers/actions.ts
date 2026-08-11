import { Page, expect } from '@playwright/test';
import { SEL } from './selectors';

/**
 * Navigate to a specific editor section using the sidebar buttons.
 */
export async function navigateToSection(page: Page, sectionSelector: string): Promise<void> {
  await page.locator(sectionSelector).click();
}

/**
 * Click Create New Resume on the dashboard and wait for editor view.
 */
export async function createResumeFromDashboard(page: Page): Promise<void> {
  await page.locator(SEL.CREATE_RESUME_BTN).first().click();
  await page.waitForURL('**/edit/*');
  
  const manualBtn = page.getByRole('button', { name: /Create Manually/i });
  try {
    await manualBtn.waitFor({ state: 'visible', timeout: 5000 });
    await manualBtn.click();
    // Wait for the framer-motion exit animation to complete (modal unmounts)
    await manualBtn.waitFor({ state: 'hidden', timeout: 5000 });
  } catch (e) {
    // Modal might not appear or is already closed
  }

  try {
    const skipTourLocator = page.locator('button:has-text("Skip Tour"), button[title="Skip Tour"]').first();
    await skipTourLocator.waitFor({ state: 'visible', timeout: 4000 });
    await page.evaluate(() => {
      const btn = document.querySelector('button[title="Skip Tour"]') as HTMLButtonElement || 
                  Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Skip Tour'));
      if (btn) btn.click();
    });
    // Wait for it to disappear
    await skipTourLocator.waitFor({ state: 'hidden', timeout: 4000 });
  } catch (e) {
    // Tour might not appear
  }

  await expect(page.locator(SEL.RESUME_PREVIEW)).toBeVisible({ timeout: 15000 });
}

/**
 * Open the user dropdown menu in the top right toolbar.
 */
export async function openUserMenu(page: Page): Promise<void> {
  await page.locator(SEL.USER_MENU_BTN).first().click({ force: true });
}

/**
 * Switch view mode between Editor, Resume (Preview), and Portfolio.
 */
export async function switchMode(page: Page, modeSelector: string): Promise<void> {
  await page.locator(modeSelector).first().click();
}

/**
 * Fill standard personal info fields in the Personal Info section.
 */
export async function fillPersonalInfo(
  page: Page,
  data: { name?: string; title?: string; email?: string; phone?: string }
): Promise<void> {
  await navigateToSection(page, SEL.NAV_PERSONAL);
  if (data.name !== undefined) await page.locator(SEL.PERSONAL_NAME_INPUT).fill(data.name);
  if (data.title !== undefined) await page.locator(SEL.PERSONAL_TITLE_INPUT).fill(data.title);
  if (data.email !== undefined) await page.locator(SEL.PERSONAL_EMAIL_INPUT).fill(data.email);
  if (data.phone !== undefined) await page.locator(SEL.PERSONAL_PHONE_INPUT).fill(data.phone);
}

/**
 * Mock AI endpoint responses for providers like Ollama or OpenAI.
 */
export async function mockAIEndpoint(page: Page, responseBody = { content: 'Mock AI review analysis content.' }): Promise<void> {
  // Intercept Ollama and OpenAI API patterns
  await page.route('**/api/chat', async (route) => {
    // Ollama stream format
    const chunk = JSON.stringify({ message: { content: responseBody.content }, done: true });
    await route.fulfill({
      status: 200,
      contentType: 'application/x-ndjson',
      body: chunk + '\n'
    });
  });

  await page.route('https://api.openai.com/v1/chat/completions', async (route) => {
    // OpenAI SSE format
    const chunk = JSON.stringify({
      id: 'mock-chat-id',
      object: 'chat.completion.chunk',
      choices: [{ delta: { content: responseBody.content } }]
    });
    await route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      body: `data: ${chunk}\n\ndata: [DONE]\n\n`
    });
  });

  await page.route('**/models/*:streamGenerateContent*', async (route) => {
    // Gemini SSE format
    const chunk = JSON.stringify({
      candidates: [{ content: { parts: [{ text: responseBody.content }] } }]
    });
    await route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      body: `data: ${chunk}\n\n`
    });
  });
}
