import logger from '../utils/logger';
import type { AIProvider, AIProviderConfig, ProviderMeta } from '../types/ai';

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

export const BUILTIN_PROVIDER_ID = 'builtin-ai-provider';

let remoteBuiltInConfig: {
  provider?: string;
  apiKey?: string;
  model?: string;
  label?: string;
  baseUrl?: string;
} | null = null;

import { remoteConfig } from '../firebase/firebaseConfig';
import { fetchAndActivate, getString } from 'firebase/remote-config';

/**
 * Fetches the AI provider config from Firebase Remote Config.
 */
export const initializeRemoteConfigProvider = async (): Promise<void> => {
  // Bypass for E2E tests to avoid invalid API key errors and provide a mock AI provider
  if (typeof window !== 'undefined' && (window as any).__E2E_MODE__) {
    remoteBuiltInConfig = {
      provider: 'google',
      apiKey: 'test-mock-key',
      model: 'gemini-2.0-flash',
      label: 'Mock AI (Test)',
      baseUrl: '',
    };
    return;
  }

  try {
    await fetchAndActivate(remoteConfig);
    const remoteValue = getString(remoteConfig, 'FREE_DEFAULT_AI_PROVIDER');
    if (remoteValue) {
      try {
        const parsed = JSON.parse(remoteValue);
        remoteBuiltInConfig = {
          provider: parsed.ai_provider, // Handle potential typo in user prompt
          apiKey: parsed.ai_api_key,
          model: parsed.ai_model,
          label: parsed.ai_label,
          baseUrl: parsed.ai_base_url,
        };
        logger.info('Remote config for AI provider loaded.');
      } catch (e) {
        logger.error('Failed to parse FREE_DEFAULT_AI_PROVIDER remote config', e);
      }
    }
  } catch (e) {
    logger.error('Failed to fetch remote config', e);
  }
};

/**
 * Returns the built-in AI API key configured via remote config.
 */
export const resolveBuiltInApiKey = (): string => {
  if (remoteBuiltInConfig?.apiKey) return remoteBuiltInConfig.apiKey.trim();
  return '';
};

/**
 * Creates a built-in AIProviderConfig from remote config.
 * The actual API key is omitted from the state object (`apiKey: ''`) so it is never exposed in Redux or IndexedDB storage.
 */
export const createBuiltInProvider = (): AIProviderConfig | null => {
  const envProviderRaw = remoteBuiltInConfig?.provider;
  const isValidProvider = envProviderRaw && Object.prototype.hasOwnProperty.call(PROVIDER_META, envProviderRaw);
  const providerType: AIProvider = isValidProvider ? (envProviderRaw as AIProvider) : 'google';
  const meta = PROVIDER_META[providerType];
  const apiKey = resolveBuiltInApiKey();

  if (meta.requiresApiKey && !apiKey) return null;

  const customLabel = remoteBuiltInConfig?.label;
  const customModel = remoteBuiltInConfig?.model;
  const customBaseUrl = remoteBuiltInConfig?.baseUrl;
  const defaultFallbackModel = providerType === 'google' ? 'gemini-2.0-flash' : (meta.fallbackModels[0] ?? '');

  return {
    id: BUILTIN_PROVIDER_ID,
    provider: providerType,
    label: customLabel || `${meta.name} (Free)`,
    apiKey: '', // Keep empty in state and storage for security
    baseUrl: customBaseUrl || meta.defaultBaseUrl,
    model: customModel || defaultFallbackModel,
    isDefault: false,
    isConnected: true,
    isBuiltIn: true,
  };
};

