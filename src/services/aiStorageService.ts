import type { AIProviderConfig } from '../types/ai';

const STORAGE_KEY = 'zapcv-ai-providers';
const ACTIVE_KEY = 'zapcv-ai-active-provider';

export function saveAIProviders(providers: AIProviderConfig[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(providers));
  } catch (err) {
    console.error('[aiStorage] Failed to save providers:', err);
  }
}

export function loadAIProviders(): AIProviderConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as AIProviderConfig[];
  } catch {
    return [];
  }
}

export function saveActiveProviderId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_KEY);
    }
  } catch (err) {
    console.error('[aiStorage] Failed to save active provider:', err);
  }
}

export function loadActiveProviderId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function clearAIProviders(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(ACTIVE_KEY);
}
