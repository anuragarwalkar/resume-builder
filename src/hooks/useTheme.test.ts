import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme';

vi.mock('../services/analyticsService', () => ({
  trackThemeModeChange: vi.fn(),
}));

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark', 'light');
    vi.clearAllMocks();
  });

  it('initializes with system theme by default', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.mode).toBe('system');
    // setup.ts mocks matchMedia to false (light)
    expect(result.current.resolved).toBe('light');
    expect(document.documentElement.classList.contains('light')).toBe(true);
  });

  it('reads from localStorage on init', () => {
    localStorage.setItem('themeMode', 'dark');
    const { result } = renderHook(() => useTheme());
    expect(result.current.mode).toBe('dark');
    expect(result.current.resolved).toBe('dark');
  });

  it('updates theme mode and saves to localStorage', () => {
    const { result } = renderHook(() => useTheme());
    
    act(() => {
      result.current.setMode('dark');
    });

    expect(result.current.mode).toBe('dark');
    expect(result.current.resolved).toBe('dark');
    expect(localStorage.getItem('themeMode')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('clears localStorage when set to system', () => {
    localStorage.setItem('themeMode', 'dark');
    const { result } = renderHook(() => useTheme());
    
    act(() => {
      result.current.setMode('system');
    });

    expect(result.current.mode).toBe('system');
    expect(localStorage.getItem('themeMode')).toBeNull();
  });

  it('cycles theme correctly', () => {
    const { result } = renderHook(() => useTheme()); // initial is system (resolved light)
    
    act(() => {
      result.current.cycleTheme(); // system -> dark
    });
    expect(result.current.mode).toBe('dark');

    act(() => {
      result.current.cycleTheme(); // dark -> light
    });
    expect(result.current.mode).toBe('light');

    act(() => {
      result.current.cycleTheme(); // light -> system
    });
    expect(result.current.mode).toBe('system');
  });
});
