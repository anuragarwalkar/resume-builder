import { useEffect, useState, useRef } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { Download, FileText, Globe, AlertCircle, Sun, Moon, Monitor, Sparkles, LayoutDashboard } from 'lucide-react';
import { trackPublicView } from '../../services/analyticsService';
import { useGetPublicResumeQuery } from '../../store/resumeApi';
import { ResumePreview } from '../preview/ResumePreview';
import { PortfolioView } from '../portfolio/PortfolioView';
import { PreviewScaler } from '../preview/PreviewScaler';
import { AppFooter } from '../layout/AppFooter';
import { usePdfExport } from '../../hooks/usePdfExport';
import { useTheme } from '../../hooks/useTheme';
import type { ThemeMode } from '../../hooks/useTheme';
import { useZoom } from '../../hooks/useZoom';
import { ZoomControls } from '../shared/ZoomControls';
import { PreviewModeSkeleton, PortfolioSkeleton } from '../shared/SkeletonLoader';
import { CreateYourOwnBanner } from './CreateYourOwnBanner';
import { useCreateYourOwnBanner } from '../../hooks/useCreateYourOwnBanner';
import { useAuth } from '../../context/AuthContext';
import { LoginButton } from '../shared/LoginButton';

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

export function PublicResumeView() {
  const [viewMode, setViewMode] = useState<'resume' | 'portfolio'>('resume');
  const { linkId } = useParams<{ linkId: string }>();
  const location = useLocation();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(false);
  const { isVisible, dismiss } = useCreateYourOwnBanner();
  const { data: resume, isLoading, isError } = useGetPublicResumeQuery(linkId || '', {
    skip: !linkId,
  });

  const { user } = useAuth();
  const [showUpdateBanner, setShowUpdateBanner] = useState(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const pdfVersion = searchParams.get('v');

    if (resume?.updatedAt && pdfVersion) {
      const pdfTime = parseInt(pdfVersion, 10);
      // Give a small buffer of 5 seconds
      if (!isNaN(pdfTime) && resume.updatedAt > pdfTime + 5000) {
        setShowUpdateBanner(true);
      }
    }
  }, [resume?.updatedAt, location.search]);

  const { exportPdf } = usePdfExport();
  const [downloading, setDownloading] = useState(false);
  const { mode: themeMode, cycleTheme } = useTheme();

  useEffect(() => {
    if (linkId) {
      trackPublicView(linkId);
    }
  }, [linkId]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsAtBottom(entry.isIntersecting);
      },
      { root: null, threshold: 0 }
    );

    const currentRef = bottomRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [viewMode, resume]);

  const { zoom, setZoom, autoScale, setAutoScale, containerRef: previewContainerRef } = useZoom();

  const handleDownload = async () => {
    if (!resume) return;
    setDownloading(true);
    await new Promise((r) => setTimeout(r, 300));
    await exportPdf(resume, {
      filename: `${resume.personal.name.replace(/\s+/g, '_') || 'resume'}.pdf`,
    });
    setDownloading(false);
  };

  if (isError || (!resume && !isLoading)) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--content-bg)]">
        <div className="flex flex-col items-center gap-4 px-8 py-10 max-w-sm text-center rounded-2xl border border-[var(--border-color)] bg-[var(--panel-bg)] shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
            <AlertCircle size={24} className="text-red-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-1">Resume not found</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              The link you followed might be invalid, or the resume has been removed by the owner.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Update Banner */}
      {showUpdateBanner && (
        <div className="bg-indigo-600 px-4 py-2.5 text-center shrink-0 z-50 shadow-sm border-b border-indigo-700 flex justify-center items-center gap-2">
          <AlertCircle size={14} className="text-white opacity-80" />
          <p className="text-[13px] font-medium text-white">
            This candidate has updated their profile since this PDF was generated. You are viewing the latest version.
          </p>
        </div>
      )}

      {/* Public Header */}
      <header className="min-h-14 h-auto py-2 bg-[var(--sidebar-bg)] border-b border-[var(--border-color)] px-2 sm:px-4 shrink-0 z-50">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
              <FileText size={14} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-[var(--text-primary)] hidden md:block min-w-0 truncate">
              {isLoading ? 'Loading...' : `${resume?.personal.name}'s Resume`}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0 justify-end">
            {/* Theme toggle */}
            <button
              onClick={cycleTheme}
              title={`Theme: ${THEME_LABELS[themeMode]} — click to cycle`}
              className="hidden sm:flex shrink-0 w-8 h-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] transition-all cursor-pointer"
            >
              {THEME_ICONS[themeMode]}
            </button>

            <Link
              to="/"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] transition-all shrink-0"
              title={user ? "Go to Dashboard" : "Create your own"}
            >
              {user ? <LayoutDashboard size={13} className="text-indigo-400" /> : <Sparkles size={13} className="text-indigo-400" />}
              <span className="hidden lg:inline">{user ? "Dashboard" : "Create your own"}</span>
            </Link>
            
            {user && <LoginButton />}

            {viewMode === 'resume' && (
              <button
                onClick={handleDownload}
                disabled={downloading || isLoading}
                className={`flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 transition-all shadow-lg shadow-indigo-500/20 border border-indigo-500/30 shrink-0 ${isLoading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <Download size={13} />
                <span className="hidden lg:inline">{downloading ? 'Exporting…' : 'Download PDF'}</span>
              </button>
            )}
          </div>
        </div>

        <nav className="mt-2 flex items-center justify-center px-1">
          <div className="flex items-center bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl p-1 gap-1">
            <button
              onClick={() => setViewMode('resume')}
              disabled={isLoading}
              className={`flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                } ${viewMode === 'resume'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
                }`}
            >
              <FileText size={14} />
              <span className="hidden md:inline">Resume</span>
            </button>
            <button
              onClick={() => setViewMode('portfolio')}
              disabled={isLoading}
              className={`flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                } ${viewMode === 'portfolio'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
                }`}
            >
              <Globe size={14} />
              <span className="hidden md:inline">Portfolio</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Content Area */}
      <main className="flex-1 overflow-hidden relative bg-[var(--content-bg)] flex flex-col">
        {viewMode === 'resume' ? (
          isLoading ? (
            <PreviewModeSkeleton />
          ) : (
            <div ref={previewContainerRef} className="flex-1 overflow-y-auto py-10 w-full relative">
              <PreviewScaler maxWidth={800} zoom={zoom} onAutoScaleChange={setAutoScale}>
                <div className="shadow-2xl rounded-sm overflow-hidden bg-white w-full mx-auto" style={{ minHeight: '1131px' }}>
                  {resume && <ResumePreview resume={resume} />}
                </div>
              </PreviewScaler>
              <div className="fixed bottom-6 right-6 z-50">
                <ZoomControls zoom={zoom} setZoom={setZoom} autoScale={autoScale} className="bg-[var(--panel-bg)] shadow-xl" />
              </div>
              <div ref={bottomRef} className={`${isVisible ? 'h-40' : 'h-4'} w-full transition-all duration-300`} />
            </div>
          )
        ) : (
          isLoading ? (
            <PortfolioSkeleton />
          ) : (
            <div className="flex-1 overflow-y-auto w-full">
              {resume && <PortfolioView resume={resume} />}
              <div ref={bottomRef} className={`${isVisible ? 'h-40' : 'h-4'} w-full transition-all duration-300`} />
            </div>
          )
        )}
      </main>
      {isVisible && !isLoading && !isError && resume && <CreateYourOwnBanner isAtBottom={isAtBottom} onDismiss={dismiss} />}
      <AppFooter />
    </div>
  );
}
