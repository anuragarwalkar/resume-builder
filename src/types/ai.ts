/** Supported AI provider identifiers */
export type AIProvider = 'openai' | 'anthropic' | 'google' | 'ollama';

/** User-configured AI provider instance */
export interface AIProviderConfig {
  id: string;
  provider: AIProvider;
  label: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  isDefault: boolean;
  isConnected: boolean;
  isBuiltIn?: boolean;
}

/** Supported AI modal operating modes */
export type AIGenerateMode = 'generate' | 'refine';

/** Redux state shape for AI settings */
export interface AISettingsState {
  providers: AIProviderConfig[];
  activeProviderId: string | null;
  settingsModalOpen: boolean;
  settingsModalTab: 'general' | 'ai';
  availableModels: Record<string, string[]>;
  modelsFetching: Record<string, boolean>;
  generateModalOpen: boolean;
  generateMode: AIGenerateMode;
  generateStatus: 'idle' | 'generating' | 'success' | 'error';
  generateError: string | null;
}

/** Static metadata for each provider type (used in UI) */
export interface ProviderMeta {
  id: AIProvider;
  name: string;
  description: string;
  iconName: string;
  defaultBaseUrl: string;
  fallbackModels: string[];
  requiresApiKey: boolean;
  placeholder: string;
  helpText: string;
}
