import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePWAInstall } from './usePWAInstall';

describe('usePWAInstall', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with default values', () => {
    const { result } = renderHook(() => usePWAInstall());
    expect(result.current.isInstallable).toBe(false);
    expect(result.current.isInstalled).toBe(false); // In setup matchMedia is false for standalone
  });

  it('handles beforeinstallprompt event', () => {
    const { result } = renderHook(() => usePWAInstall());
    
    act(() => {
      const event = new Event('beforeinstallprompt');
      event.preventDefault = vi.fn();
      window.dispatchEvent(event);
    });

    expect(result.current.isInstallable).toBe(true);
  });

  it('handles appinstalled event', () => {
    const { result } = renderHook(() => usePWAInstall());
    
    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });

    expect(result.current.isInstallable).toBe(false);
    expect(result.current.isInstalled).toBe(true);
  });

  it('installPWA calls prompt and handles userChoice', async () => {
    const { result } = renderHook(() => usePWAInstall());
    
    let deferredPrompt: any;

    act(() => {
      deferredPrompt = new Event('beforeinstallprompt') as any;
      deferredPrompt.preventDefault = vi.fn();
      deferredPrompt.prompt = vi.fn().mockResolvedValue(undefined);
      deferredPrompt.userChoice = Promise.resolve({ outcome: 'accepted' });
      window.dispatchEvent(deferredPrompt);
    });

    expect(result.current.isInstallable).toBe(true);

    await act(async () => {
      await result.current.installPWA();
    });

    expect(deferredPrompt.prompt).toHaveBeenCalled();
    expect(result.current.isInstallable).toBe(false); // Prompt used and discarded
  });
});
