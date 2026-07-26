import { z } from 'zod';
import type { AIProvider, AIProviderConfig } from '../types/ai';
import type { ResumeData } from '../types/resume';

/**
 * Creates a LangChain BaseChatModel instance for the given provider config.
 * Each provider is dynamically imported to enable lazy-loading of the AI bundle.
 */
export async function createChatModel(config: AIProviderConfig) {
  switch (config.provider) {
    case 'openai': {
      const { ChatOpenAI } = await import('@langchain/openai');
      return new ChatOpenAI({
        openAIApiKey: config.apiKey,
        modelName: config.model,
        configuration: { baseURL: config.baseUrl || undefined },
      });
    }
    case 'anthropic': {
      const { ChatAnthropic } = await import('@langchain/anthropic');
      return new ChatAnthropic({
        anthropicApiKey: config.apiKey,
        modelName: config.model,
        anthropicApiUrl: config.baseUrl || undefined,
      });
    }
    case 'google': {
      const { ChatGoogleGenerativeAI } = await import('@langchain/google-genai');
      return new ChatGoogleGenerativeAI({
        apiKey: config.apiKey,
        model: config.model,
      });
    }
    case 'ollama': {
      const { ChatOllama } = await import('@langchain/ollama');
      return new ChatOllama({
        baseUrl: config.baseUrl || 'http://localhost:11434',
        model: config.model,
      });
    }
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
}

/**
 * Test connectivity by sending a minimal prompt.
 * Returns { ok: true } on success, or { ok: false, error: string } on failure.
 */
export async function testConnection(
  config: AIProviderConfig
): Promise<{ ok: boolean; error?: string }> {
  try {
    const model = await createChatModel(config);
    await model.invoke('Say "connected" in one word.');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? 'Unknown error' };
  }
}

export async function invokeModel(
  config: AIProviderConfig,
  prompt: string
): Promise<string> {
  const model = await createChatModel(config);
  const response = await model.invoke(prompt);
  return typeof response.content === 'string'
    ? response.content
    : JSON.stringify(response.content);
}

/**
 * Invoke the model with a prompt and stream the text response.
 */
export async function* streamModel(
  config: AIProviderConfig,
  prompt: string
): AsyncGenerator<string> {
  const model = await createChatModel(config);
  // @ts-ignore - LangChain BaseChatModel supports stream() in newer versions
  const stream = await model.stream(prompt);
  for await (const chunk of stream) {
    if (typeof chunk.content === 'string') {
      yield chunk.content;
    } else if (chunk.content) {
      yield JSON.stringify(chunk.content);
    }
  }
}

/**
 * Fetch available models from the provider API.
 * Falls back to the hardcoded list in PROVIDER_META on failure.
 */
export async function fetchAvailableModels(
  provider: AIProvider,
  apiKey: string,
  baseUrl: string
): Promise<string[]> {
  switch (provider) {
    case 'openai':
      return fetchOpenAIModels(apiKey, baseUrl);
    case 'anthropic':
      return fetchAnthropicModels(apiKey, baseUrl);
    case 'google':
      return fetchGoogleModels(apiKey);
    case 'ollama':
      return fetchOllamaModels(baseUrl);
    default:
      return [];
  }
}

async function fetchOpenAIModels(apiKey: string, baseUrl: string): Promise<string[]> {
  const url = `${baseUrl || 'https://api.openai.com/v1'}/models`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`);

  const json = await res.json();
  const models: string[] = (json.data ?? [])
    .map((m: any) => m.id as string)
    .filter((id: string) => id.startsWith('gpt-') || id.startsWith('o') || id.startsWith('chatgpt-'))
    .sort();
  return models;
}

async function fetchAnthropicModels(apiKey: string, baseUrl: string): Promise<string[]> {
  const url = `${baseUrl || 'https://api.anthropic.com'}/v1/models`;
  const res = await fetch(url, {
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
  });
  if (!res.ok) throw new Error(`Anthropic API error: ${res.status}`);

  const json = await res.json();
  const models: string[] = (json.data ?? [])
    .map((m: any) => m.id as string)
    .sort();
  return models;
}

async function fetchGoogleModels(apiKey: string): Promise<string[]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google API error: ${res.status}`);

  const json = await res.json();
  const models: string[] = (json.models ?? [])
    .map((m: any) => (m.name as string).replace('models/', ''))
    .filter((id: string) => id.startsWith('gemini-'))
    .sort();
  return models;
}

async function fetchOllamaModels(baseUrl: string): Promise<string[]> {
  const url = `${baseUrl || 'http://localhost:11434'}/api/tags`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Ollama API error: ${res.status}`);

  const json = await res.json();
  const models: string[] = (json.models ?? [])
    .map((m: any) => m.name as string)
    .sort();
  return models;
}

const resumeSchema = z.object({
  personal: z.object({
    name: z.string().describe("Full name"),
    title: z.string().describe("Professional title"),
    email: z.string().describe("Email address"),
    phone: z.string().describe("Phone number"),
    location: z.string().describe("City, State, Country"),
    website: z.string().describe("Personal website URL"),
    linkedin: z.string().describe("LinkedIn URL"),
    github: z.string().describe("GitHub URL"),
    summary: z.string().describe("Professional summary"),
    avatar: z.string().optional(),
  }),
  experience: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    company: z.string(),
    role: z.string(),
    startDate: z.string().describe("YYYY-MM"),
    endDate: z.string().describe("YYYY-MM or Present"),
    current: z.boolean(),
    location: z.string(),
    description: z.string(),

    technologies: z.array(z.string()).describe("Technologies used"),
  })),
  education: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    institution: z.string(),
    degree: z.string(),
    field: z.string(),
    startDate: z.string().describe("YYYY-MM"),
    endDate: z.string().describe("YYYY-MM or Present"),
    gpa: z.string(),
    description: z.string().describe("Description of studies"),
  })),
  skills: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    name: z.string(),
    level: z.number().min(1).max(5).describe("Skill level 1-5"),
    category: z.string(),
  })),
  projects: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    name: z.string(),
    description: z.string(),
    technologies: z.array(z.string()),
    liveUrl: z.string(),
    githubUrl: z.string(),

    featured: z.boolean(),
  })),
  certifications: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    name: z.string(),
    issuer: z.string(),
    date: z.string().describe("YYYY-MM"),
    credentialUrl: z.string(),
    expiryDate: z.string().describe("YYYY-MM or empty"),
  })),
}).describe("A complete professional resume structure");

export async function generateResume(
  config: AIProviderConfig,
  promptText: string
): Promise<Partial<ResumeData>> {
  const model = await createChatModel(config);
  
  try {
    // Attempt to use structured output (works well with modern OpenAI, Anthropic, Gemini models)
    if (typeof model.withStructuredOutput === 'function') {
      const structuredLlm = model.withStructuredOutput(resumeSchema);
      const result = await structuredLlm.invoke([
        { role: 'system', content: 'You are an expert resume writer. Generate a highly professional resume based on the following text.' },
        { role: 'user', content: promptText }
      ]);
      return result as Partial<ResumeData>;
    }
  } catch (err) {
    console.warn("Structured output failed or not supported by provider, falling back to JSON parsing", err);
  }

  // Fallback for providers that don't support .withStructuredOutput() natively
  const fallbackPrompt = `
You are an expert resume writer. Generate a highly professional resume based on the following text.
You MUST output valid JSON matching the following schema. Return ONLY the JSON, without markdown formatting or code blocks.

Schema:
${JSON.stringify(resumeSchema.shape, null, 2)}

User text:
${promptText}
  `;

  const response = await model.invoke(fallbackPrompt);
  const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
  
  try {
    const cleaned = content.replace(/^```json\\n?/, '').replace(/\\n?```$/, '').trim();
    return JSON.parse(cleaned) as Partial<ResumeData>;
  } catch (_err) {
    throw new Error("Failed to parse AI response as valid JSON.");
  }
}

import type { ATSResult } from '../types/ats';

export async function* streamATSReview(
  config: AIProviderConfig,
  resume: ResumeData,
  offlineResult: ATSResult
): AsyncGenerator<string> {
  const model = await createChatModel(config);
  
  // Recursively clean HTML tags and entities from the resume object
  // since the PDF export strips HTML, ATS will only see raw text.
  const cleanResumeData = (data: any): any => {
    if (typeof data === 'string') {
      try {
        // Replace non-breaking spaces with standard spaces before parsing
        let cleanedHtml = data.replace(/&nbsp;/g, ' ').replace(/\u00A0/g, ' ');
        // Add newlines before list items and after block elements so they don't concatenate
        cleanedHtml = cleanedHtml.replace(/<br\s*\/?>/gi, '\n');
        cleanedHtml = cleanedHtml.replace(/<li>/gi, '\n• ');
        cleanedHtml = cleanedHtml.replace(/<\/p>|<\/div>|<\/h[1-6]>/gi, '\n\n');
        
        const doc = new DOMParser().parseFromString(cleanedHtml, 'text/html');
        return (doc.body.textContent || '').trim().replace(/\n{3,}/g, '\n\n');
      } catch {
        return data.replace(/<[^>]*>?/gm, ' ').replace(/\u00A0/g, ' ').trim();
      }
    }
    if (Array.isArray(data)) return data.map(cleanResumeData);
    if (typeof data === 'object' && data !== null) {
      const cleaned: Record<string, any> = {};
      for (const [k, v] of Object.entries(data)) {
        cleaned[k] = cleanResumeData(v);
      }
      return cleaned;
    }
    return data;
  };

  const cleanResume = cleanResumeData(resume);

  const prompt = `
You are an expert ATS (Applicant Tracking System) optimization AI. 
Review the following resume and the initial rule-based offline ATS score.

Initial Offline Score: ${offlineResult.overallScore}/100
Grade: ${offlineResult.grade}

Resume Data:
${JSON.stringify(cleanResume, null, 2)}

Provide a detailed, professional review formatted EXACTLY with the following Markdown headings. Under each heading, provide specific actionable feedback, missing keywords, and formatting issues.

### Overall
[Your overall analysis here]

### Personal
[Feedback for Personal section]

### Summary
[Feedback for Summary section]

### Experience
[Feedback for Experience section]

### Education
[Feedback for Education section]

### Skills
[Feedback for Skills section]

### Projects
[Feedback for Projects section]

### Certifications
[Feedback for Certifications section]

Stream your response directly to the user in clean Markdown. Do NOT deviate from these exact headings. If a section is perfect, briefly say so under its heading.
  `.trim();

  // @ts-ignore
  const stream = await model.stream(prompt);
  for await (const chunk of stream) {
    if (typeof chunk.content === 'string') {
      yield chunk.content;
    } else if (chunk.content) {
      yield JSON.stringify(chunk.content);
    }
  }
}
