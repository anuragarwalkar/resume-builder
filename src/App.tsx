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
import { LoginModal } from './components/auth/LoginModal';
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
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
          <Layers size={14} className="text-white" />
        </div>
        <span className="text-sm font-semibold text-[var(--text-primary)] hidden md:block shrink-0">Portfolio Editor</span>
        <ChevronRight size={12} className="text-[var(--text-muted)] hidden md:block shrink-0" />
        <span className="text-sm text-[var(--text-muted)] hidden sm:block truncate max-w-32 lg:max-w-48">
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
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg border border-[var(--border-color)]">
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
          <div className="flex h-full flex-col md:flex-row">
            <EditorSidebar panelWidth={panelWidth} />
            {/* Resize Handle */}
            <div
              className="hidden md:flex group relative w-4 shrink-0 cursor-col-resize items-center justify-center z-20"
              onMouseDown={startResizing}
              style={{ userSelect: 'none' }}
            >
              <div className={`w-0.5 h-full transition-colors ${isResizing ? 'bg-indigo-500' : 'bg-transparent group-hover:bg-indigo-500/50'}`} />
            </div>
            <div className={`hidden md:block flex-1 overflow-y-auto bg-[var(--content-bg)] ${isResizing ? 'select-none pointer-events-none' : ''}`}>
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

  const [showLoginModal, setShowLoginModal] = useState(() => {
    return !user && localStorage.getItem('hideLoginPopup') !== 'true';
  });

  return (
    <ResumeSyncProvider>
      <AppContent themeMode={themeMode} cycleTheme={cycleTheme} />
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}
    </ResumeSyncProvider>
  );
}

export default App;
