import { useState } from 'react';
import {
  FileEdit,
  Eye,
  Globe,
  Download,
  Layers,
  ChevronRight,
  Sun,
  Moon,
  Monitor,
  Cloud,
  CloudOff,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { EditorSidebar } from './components/editor/EditorSidebar';
import { ResumePreview } from './components/preview/ResumePreview';
import { PortfolioView } from './components/portfolio/PortfolioView';
import { LoginButton } from './components/shared/LoginButton';
import { usePdfExport } from './hooks/usePdfExport';
import { useTheme } from './hooks/useTheme';
import { useAuth } from './context/AuthContext';
import { ResumeSyncProvider } from './components/providers/ResumeSyncProvider';
import type { RootState } from './store';
import type { AppMode } from './types/resume';
import type { ThemeMode } from './hooks/useTheme';
import type { SaveStatus } from './store/resumeSlice';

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

function SaveStatusIndicator({ status }: { status: SaveStatus }) {
  if (status === 'idle') return null;
  const config = {
    saving: { icon: <Loader2 size={12} className="animate-spin" />, text: 'Saving…', color: 'var(--text-muted)' },
    saved: { icon: <Check size={12} />, text: 'Saved', color: '#10b981' },
    error: { icon: <AlertCircle size={12} />, text: 'Save failed', color: '#f43f5e' },
  } as const;
  const c = config[status];
  return (
    <span className="flex items-center gap-1 text-[10px] font-medium" style={{ color: c.color }}>
      {c.icon} {c.text}
    </span>
  );
}

/* ─── Google Logo (inline SVG) ─── */
function GoogleLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.0 24.0 0 0 0 0 21.56l7.98-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

/* ─── Login Page (shown when not authenticated) ─── */
function LoginPage({ themeMode, cycleTheme }: { themeMode: ThemeMode; cycleTheme: () => void }) {
  const { signInWithGoogle } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async () => {
    setSigningIn(true);
    setError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign-in failed:', err);
      setError('Sign-in failed. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div
      className="h-screen w-screen flex items-center justify-center overflow-hidden relative"
      style={{ background: 'var(--editor-bg)' }}
    >
      {/* Theme toggle (top right) */}
      <div className="absolute top-4 right-4 z-50">
        <button
          onClick={cycleTheme}
          title={`Theme: ${THEME_LABELS[themeMode]} — click to cycle`}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] transition-all cursor-pointer bg-[var(--editor-bg)] shadow-sm"
        >
          {THEME_ICONS[themeMode]}
        </button>
      </div>
      {/* Ambient glow effects */}
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }}
      />

      {/* Login card */}
      <div
        className="relative z-10 flex flex-col items-center gap-8 px-10 py-12 rounded-2xl border border-[var(--border-color)] max-w-md w-full mx-4 shadow-2xl"
        style={{
          background: 'var(--panel-bg)',
          boxShadow: '0 32px 64px rgba(0, 0, 0, 0.2), 0 0 0 1px var(--border-color)',
        }}
      >
        {/* Logo / Brand */}
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)',
            }}
          >
            <Layers size={24} className="text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
              Portfolio Editor
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
              Build your resume & portfolio in minutes
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="w-full flex items-center gap-3">
          <div className="flex-1 h-px bg-[var(--border-color)]" />
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-medium">
            Continue with
          </span>
          <div className="flex-1 h-px bg-[var(--border-color)]" />
        </div>

        {/* Google sign-in button */}
        <button
          onClick={handleSignIn}
          disabled={signingIn}
          className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed border border-[var(--border-color)] hover:border-[#4285F4]/40 hover:bg-[#4285F4]/8 active:scale-[0.98]"
          style={{ color: 'var(--text-primary)', background: 'var(--input-bg)' }}
        >
          {signingIn ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <GoogleLogo size={20} />
          )}
          {signingIn ? 'Signing in…' : 'Sign in with Google'}
        </button>

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 w-full">
            <AlertCircle size={14} className="text-red-400 shrink-0" />
            <span className="text-xs text-red-400">{error}</span>
          </div>
        )}

        {/* Footer text */}
        <p className="text-[11px] text-[var(--text-muted)] text-center leading-relaxed">
          Your data is securely stored in the cloud and synced across devices.
        </p>
      </div>
    </div>
  );
}

function Toolbar({ mode, setMode, themeMode, cycleTheme }: { mode: AppMode; setMode: (m: AppMode) => void; themeMode: ThemeMode; cycleTheme: () => void }) {
  const resume = useSelector((state: RootState) => state.resume.data);
  const saveStatus = useSelector((state: RootState) => state.resume.saveStatus);
  const { exportPdf } = usePdfExport();
  const { user } = useAuth();
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    await new Promise((r) => setTimeout(r, 300));
    await exportPdf(resume, {
      filename: `${resume.personal.name.replace(/\s+/g, '_') || 'resume'}.pdf`,
    });
    setDownloading(false);
  };

  const tabs: { id: AppMode; label: string; icon: React.ReactNode }[] = [
    { id: 'editor', label: 'Editor', icon: <FileEdit size={14} /> },
    { id: 'preview', label: 'Resume', icon: <Eye size={14} /> },
    { id: 'portfolio', label: 'Portfolio', icon: <Globe size={14} /> },
  ];

  return (
    <header className="h-14 bg-[var(--sidebar-bg)] border-b border-[var(--border-color)] flex items-center justify-between px-4 shrink-0 z-50">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Layers size={14} className="text-white" />
        </div>
        <span className="text-sm font-semibold text-[var(--text-primary)] hidden sm:block">Portfolio Editor</span>
        <ChevronRight size={12} className="text-[var(--text-muted)] hidden sm:block" />
        <span className="text-sm text-[var(--text-muted)] hidden sm:block truncate max-w-48">
          {resume.personal.name || 'Untitled'}
        </span>
      </div>

      <nav className="flex items-center bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl p-1 gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setMode(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
              mode === tab.id
                ? 'bg-indigo-600 text-white shadow'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        {/* Cloud sync status */}
        {user && (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-[var(--border-color)]">
            {saveStatus === 'saving' ? (
              <Cloud size={13} className="text-[var(--text-muted)] animate-pulse" />
            ) : saveStatus === 'error' ? (
              <CloudOff size={13} className="text-red-400" />
            ) : (
              <Cloud size={13} className="text-emerald-400" />
            )}
            <SaveStatusIndicator status={saveStatus} />
          </div>
        )}

        {/* Login / user avatar */}
        <LoginButton />

        {/* Theme toggle */}
        <button
          onClick={cycleTheme}
          title={`Theme: ${THEME_LABELS[themeMode]} — click to cycle`}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] transition-all cursor-pointer"
        >
          {THEME_ICONS[themeMode]}
        </button>

        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 transition-all cursor-pointer shadow-lg shadow-indigo-500/20 border border-indigo-500/30"
        >
          <Download size={13} />
          <span className="hidden sm:inline">{downloading ? 'Exporting…' : 'Download PDF'}</span>
        </button>
      </div>
    </header>
  );
}

function AppContent({ themeMode, cycleTheme }: { themeMode: ThemeMode; cycleTheme: () => void }) {
  const [mode, setMode] = useState<AppMode>('editor');
  const resume = useSelector((state: RootState) => state.resume.data);
  const dataLoading = useSelector((state: RootState) => state.resume.dataLoading);
  const [panelWidth, setPanelWidth] = useState(320);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = panelWidth;
    setIsResizing(true);

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = Math.max(240, Math.min(600, startWidth + (moveEvent.clientX - startX)));
      setPanelWidth(newWidth);
    };

    const onMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Toolbar mode={mode} setMode={setMode} themeMode={themeMode} cycleTheme={cycleTheme} />
      <main className="flex-1 overflow-hidden">
        {dataLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-[var(--editor-bg)]/80 backdrop-blur-sm">
            <div className="flex items-center gap-3 px-5 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--panel-bg)] shadow-2xl">
              <Loader2 size={16} className="animate-spin text-indigo-400" />
              <span className="text-sm text-[var(--text-secondary)]">Loading your resume…</span>
            </div>
          </div>
        )}

        {mode === 'editor' && (
          <div className="flex h-full">
            <EditorSidebar panelWidth={panelWidth} />
            {/* Resize Handle */}
            <div
              className="group relative w-4 shrink-0 cursor-col-resize flex items-center justify-center z-20"
              onMouseDown={startResizing}
              style={{ userSelect: 'none' }}
            >
              <div className={`w-0.5 h-full transition-colors ${isResizing ? 'bg-indigo-500' : 'bg-transparent group-hover:bg-indigo-500/50'}`} />
            </div>
            <div className={`flex-1 overflow-y-auto bg-[var(--content-bg)] ${isResizing ? 'select-none pointer-events-none' : ''}`}>
              <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border-color)] bg-[var(--editor-bg)] sticky top-0 z-10">
                <span className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest">Live Preview</span>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-xs text-[var(--text-muted)]">Auto-updating</span>
                </div>
              </div>
              <div className="p-6 flex justify-center">
                <div className="w-full max-w-3xl shadow-2xl rounded-sm overflow-hidden">
                  <ResumePreview resume={resume} />
                </div>
              </div>
            </div>
          </div>
        )}

        {mode === 'preview' && (
          <div className="h-full overflow-y-auto bg-[var(--content-bg)] flex flex-col items-center py-10 px-4">
            <div className="w-full max-w-3xl shadow-2xl rounded-sm overflow-hidden">
              <ResumePreview resume={resume} />
            </div>
          </div>
        )}

        {mode === 'portfolio' && (
          <div className="h-full overflow-y-auto">
            <PortfolioView resume={resume} />
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  const { user } = useAuth();
  const { mode: themeMode, cycleTheme } = useTheme();

  // Gate: show login page if not authenticated
  if (!user) {
    return <LoginPage themeMode={themeMode} cycleTheme={cycleTheme} />;
  }

  return (
    <ResumeSyncProvider>
      <AppContent themeMode={themeMode} cycleTheme={cycleTheme} />
    </ResumeSyncProvider>
  );
}

export default App;
