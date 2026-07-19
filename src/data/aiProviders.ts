import type { AIProvider, ProviderMeta } from '../types/ai';

export const PROVIDER_META: Record<AIProvider, ProviderMeta> = {
  openai: {
    id: 'openai',
    name: 'OpenAI',
    description: 'GPT-4o, GPT-4.1, and OpenAI-compatible APIs',
    iconName: 'brain',
    defaultBaseUrl: 'https://api.openai.com/v1',
    fallbackModels: ['gpt-4o', 'gpt-4o-mini', 'gpt-4.1', 'gpt-4.1-mini', 'gpt-4.1-nano', 'o3-mini'],
    requiresApiKey: true,
    placeholder: 'sk-...',
    helpText: 'Get your API key from https://platform.openai.com/api-keys',
  },
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic',
    description: 'Claude Opus, Sonnet, and Haiku models',
    iconName: 'sparkles',
    defaultBaseUrl: 'https://api.anthropic.com',
    fallbackModels: ['claude-sonnet-4-20250514', 'claude-haiku-35-20241022', 'claude-opus-4-20250514'],
    requiresApiKey: true,
    placeholder: 'sk-ant-...',
    helpText: 'Get your API key from https://console.anthropic.com/settings/keys',
  },
  google: {
    id: 'google',
    name: 'Google Gemini',
    description: 'Gemini 2.5 Pro, Flash, and other Gemini models',
    iconName: 'gem',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com',
    fallbackModels: ['gemini-2.5-flash-preview-05-20', 'gemini-2.5-pro-preview-06-05', 'gemini-2.0-flash'],
    requiresApiKey: true,
    placeholder: 'AIza...',
    helpText: 'Get your API key from https://aistudio.google.com/apikey',
  },
  ollama: {
    id: 'ollama',
    name: 'Ollama (Local)',
    description: 'Run models locally — Llama, Mistral, DeepSeek, etc.',
    iconName: 'server',
    defaultBaseUrl: 'http://localhost:11434',
    fallbackModels: ['llama3.1', 'llama3.3', 'mistral', 'codellama', 'gemma2', 'phi3', 'deepseek-r1'],
    requiresApiKey: false,
    placeholder: '',
    helpText: 'Ensure Ollama is running locally with OLLAMA_ORIGINS=* for CORS support.',
  },
};

export const PROVIDER_LIST: AIProvider[] = ['openai', 'anthropic', 'google', 'ollama'];
