import type { AIProvider, AIProviderConfig } from '../types/ai';
import type { ResumeData } from '../types/resume';
import { resumeSchema, buildGenerateResumePrompt, buildRefineResumePrompt } from './promptBuilder';
import { resolveBuiltInApiKey } from '../data/aiProviders';

const resolveProviderApiKey = (config: AIProviderConfig): string => {
  if (config.isBuiltIn) {
    return resolveBuiltInApiKey() || config.apiKey || '';
  }
  return config.apiKey || '';
};

/**
 * Creates a LangChain BaseChatModel instance for the given provider config.
 * Each provider is dynamically imported to enable lazy-loading of the AI bundle.
 */
export async function createChatModel(config: AIProviderConfig) {
  const apiKey = resolveProviderApiKey(config);
  switch (config.provider) {
    case 'openai': {
      const { ChatOpenAI } = await import('@langchain/openai');
      return new ChatOpenAI({
        openAIApiKey: apiKey,
        modelName: config.model,
        configuration: { baseURL: config.baseUrl || undefined },
      });
    }
    case 'anthropic': {
      const { ChatAnthropic } = await import('@langchain/anthropic');
      return new ChatAnthropic({
        anthropicApiKey: apiKey,
        modelName: config.model,
        anthropicApiUrl: config.baseUrl || undefined,
      });
    }
    case 'google': {
      const { ChatGoogleGenerativeAI } = await import('@langchain/google-genai');
      return new ChatGoogleGenerativeAI({
        apiKey,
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
  const fallbackPrompt = buildGenerateResumePrompt(promptText);

  const response = await model.invoke(fallbackPrompt);
  const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
  
  return parseAIResumeResponse(content);
}

export function parseAIResumeResponse(rawContent: string): Partial<ResumeData> {
  let cleaned = rawContent.trim();
  const jsonMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (jsonMatch && jsonMatch[1]) {
    cleaned = jsonMatch[1].trim();
  } else {
    cleaned = cleaned.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
  }
  
  const firstBraced = cleaned.indexOf('{');
  const lastBraced = cleaned.lastIndexOf('}');
  if (firstBraced !== -1 && lastBraced !== -1 && lastBraced > firstBraced) {
    cleaned = cleaned.substring(firstBraced, lastBraced + 1);
  }
  
  try {
    return JSON.parse(cleaned) as Partial<ResumeData>;
  } catch {
    throw new Error("Failed to parse AI response as valid JSON.");
  }
}

export async function* streamGenerateResume(
  config: AIProviderConfig,
  promptText: string
): AsyncGenerator<string> {
  const model = await createChatModel(config);
  const prompt = buildGenerateResumePrompt(promptText);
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

export async function refineResume(
  config: AIProviderConfig,
  existingResume: ResumeData,
  instruction: string,
  jobDescription?: string,
  targetSections?: string[]
): Promise<Partial<ResumeData>> {
  const model = await createChatModel(config);
  const promptText = buildRefineResumePrompt(existingResume, instruction, jobDescription, targetSections);
  
  try {
    if (typeof model.withStructuredOutput === 'function') {
      const structuredLlm = model.withStructuredOutput(resumeSchema);
      const result = await structuredLlm.invoke([
        { role: 'system', content: 'You are an expert resume consultant. Refine the resume as requested.' },
        { role: 'user', content: promptText }
      ]);
      return result as Partial<ResumeData>;
    }
  } catch (err) {
    console.warn("Structured output failed or not supported by provider, falling back to JSON parsing", err);
  }

  const response = await model.invoke(promptText);
  const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
  return parseAIResumeResponse(content);
}

export async function* streamRefineResume(
  config: AIProviderConfig,
  existingResume: ResumeData,
  instruction: string,
  jobDescription?: string,
  targetSections?: string[]
): AsyncGenerator<string> {
  const model = await createChatModel(config);
  const prompt = buildRefineResumePrompt(existingResume, instruction, jobDescription, targetSections);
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


import type { ATSResult } from '../types/ats';
import { cleanResumeData } from './atsFormatter';

export async function* streamATSReview(
  config: AIProviderConfig,
  resume: ResumeData,
  offlineResult: ATSResult
): AsyncGenerator<string> {
  const model = await createChatModel(config);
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
