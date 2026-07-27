import { useState, useEffect } from 'react';
import { trackThemeModeChange } from '../services/analyticsService';

export type ThemeMode = 'system' | 'dark' | 'light';
export type ResolvedTheme = 'dark' | 'light';

function getOsTheme(): ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const THEME_CHANGE_EVENT = 'onThemeChange';

export function useTheme() {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('themeMode') as ThemeMode) || 'system';
  });

  const setMode = (newMode: ThemeMode | ((prev: ThemeMode) => ThemeMode)) => {
    const value = typeof newMode === 'function' ? newMode(mode) : newMode;
    if (value !== mode) {
      setModeState(value);
      window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: value }));
    }
  };

  useEffect(() => {
    const handleGlobalChange = (e: any) => {
      if (e.detail && e.detail !== mode) {
        setModeState(e.detail);
      }
    };
    window.addEventListener(THEME_CHANGE_EVENT, handleGlobalChange);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, handleGlobalChange);
  }, [mode]);

  const [osTheme, setOsTheme] = useState<ResolvedTheme>(getOsTheme);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setOsTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolved: ResolvedTheme = mode === 'system' ? osTheme : mode;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(resolved);
    if (mode === 'system') {
      localStorage.removeItem('themeMode');
    } else {
      localStorage.setItem('themeMode', mode);
    }
  }, [mode, resolved]);

  const cycleTheme = () => {
    setMode((prev) => {
      if (prev === 'system') return resolved === 'dark' ? 'light' : 'dark';
      if (prev === 'dark') return 'light';
      return 'system';
    });
  };

  useEffect(() => {
    trackThemeModeChange(mode);
  }, [mode]);

  return { mode, setMode, resolved, cycleTheme };
}
