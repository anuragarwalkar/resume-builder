import { describe, it, expect } from 'vitest';
import { PROVIDER_META, PROVIDER_LIST } from './aiProviders';

describe('aiProviders', () => {
  it('contains expected providers in the list', () => {
    expect(PROVIDER_LIST).toEqual(['openai', 'anthropic', 'google', 'ollama']);
  });

  it('has metadata for all providers in the list', () => {
    PROVIDER_LIST.forEach(provider => {
      expect(PROVIDER_META[provider]).toBeDefined();
      expect(PROVIDER_META[provider].id).toBe(provider);
      expect(PROVIDER_META[provider].name).toBeTypeOf('string');
      expect(PROVIDER_META[provider].fallbackModels.length).toBeGreaterThan(0);
    });
  });

  it('correctly sets requiresApiKey', () => {
    expect(PROVIDER_META.openai.requiresApiKey).toBe(true);
    expect(PROVIDER_META.anthropic.requiresApiKey).toBe(true);
    expect(PROVIDER_META.google.requiresApiKey).toBe(true);
    expect(PROVIDER_META.ollama.requiresApiKey).toBe(false);
  });
});
