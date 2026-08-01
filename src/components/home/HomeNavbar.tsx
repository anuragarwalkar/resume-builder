import { lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { Zap, Settings, Monitor, Moon, Sun } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { LoginButton } from '../shared/LoginButton';
import { useTheme } from '../../hooks/useTheme';
import { useAISettings } from '../../hooks/useAISettings';
import type { ThemeMode } from '../../hooks/useTheme';

const SettingsModal = lazy(() =>
  import('../shared/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);

const THEME_ICONS: Record<ThemeMode, React.ReactNode> = {
  system: <Monitor size={14} />,
  dark: <Moon size={14} />,
  light: <Sun size={14} />,
};

const THEME_LABELS: Record<ThemeMode, string> = {
  system: 'System',
  dark: 'Dark',
  light: 'Light',
};

export function HomeNavbar() {
  const { mode: themeMode, cycleTheme } = useTheme();
  const { isModalOpen, openSettings } = useAISettings();
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  return (
    <nav className="border-b border-[var(--border-color)] bg-[var(--app-bg)]/95 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                <Zap size={18} fill="currentColor" />
              </div>
              <span className="font-bold text-xl tracking-tight text-[var(--text-primary)]">
                zapCV
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={cycleTheme}
              title={`Theme: ${THEME_LABELS[themeMode]} — click to cycle`}
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] transition-all cursor-pointer"
            >
              {THEME_ICONS[themeMode]}
            </button>
            
            {isDashboard && (
              <>
                <div className="h-4 w-px bg-[var(--border-color)] mx-1 hidden sm:block shrink-0"></div>
                <button
                  onClick={() => openSettings()}
                  title="Settings"
                  className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] transition-all cursor-pointer"
                >
                  <Settings size={14} />
                </button>
              </>
            )}
            
            <div className="shrink-0 ml-1 sm:ml-2">
              <LoginButton />
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && createPortal(
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
              <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <SettingsModal />
        </Suspense>,
        document.body
      )}
    </nav>
  );
}
