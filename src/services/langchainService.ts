import type { AIProvider, AIProviderConfig } from '../types/ai';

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

/**
 * Invoke the model with a prompt and return the text response.
 */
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
