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
  await expect(page.locator(SEL.RESUME_PREVIEW)).toBeVisible();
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
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ message: { content: responseBody.content }, done: true })
    });
  });

  await page.route('https://api.openai.com/v1/chat/completions', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'mock-chat-id',
        object: 'chat.completion',
        choices: [{ message: { role: 'assistant', content: responseBody.content } }]
      })
    });
  });
}
