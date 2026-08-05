import { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import {
  FileEdit,
  Eye,
  Globe,
  Download,
  ChevronRight,
  ChevronDown,
  Sun,
  Moon,
  Monitor,
  FileText,
  Share2,
  Check,
  Sparkles,
  Settings,
  Zap,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { LoginButton } from '../shared/LoginButton';
import { usePdfExport } from '../../hooks/usePdfExport';
import { useAuth } from '../../context/AuthContext';
import { useAISettings } from '../../hooks/useAISettings';
import { NetworkSyncStatus } from './NetworkSyncStatus';
import { PdfPreviewModal } from '../shared/PdfPreviewModal';
import { ShareModal } from '../shared/ShareModal';
import { ResumeSwitcher } from '../shared/ResumeSwitcher';
import { useGeneratePublicLinkMutation, useRemovePublicLinkMutation } from '../../store/resumeApi';
import { setPublicLink } from '../../store/resumeSlice';
import { toggleGenerateModal } from '../../store/aiSlice';
import { isResumeEmpty } from '../../utils/resumeUtils';
import type { RootState } from '../../store';
import type { AppMode } from '../../types/resume';
import type { ThemeMode } from '../../hooks/useTheme';

const SettingsModal = lazy(() =>
  import('../shared/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);

const AIResumeModal = lazy(() =>
  import('../shared/AIResumeModal').then((m) => ({ default: m.AIResumeModal }))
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

export function Toolbar({ mode, setMode, themeMode, cycleTheme }: { mode: AppMode; setMode: (m: AppMode) => void; themeMode: ThemeMode; cycleTheme: () => void }) {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);
  const dataLoading = useSelector((state: RootState) => state.resume.dataLoading);
  const { exportPdf, generatePdfUrl } = usePdfExport();
  const { user, loading: authLoading } = useAuth();
  const activeResumeId = useSelector((state: RootState) => state.resumeManager.activeResumeId);
  const resumes = useSelector((state: RootState) => state.resumeManager.resumes);
  const activeResume = resumes.find(r => r.id === activeResumeId);
  const resumeTitle = activeResume?.title || resume.personal.name.replace(/\s+/g, '_') || 'resume';
  const isLoading = dataLoading || authLoading || (!!user && !activeResumeId);
  const { isModalOpen, openSettings } = useAISettings();
  const generateModalOpen = useSelector((state: RootState) => state.ai.generateModalOpen);
  const [downloading, setDownloading] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadDropdownOpen, setDownloadDropdownOpen] = useState(false);
  const downloadDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (downloadDropdownRef.current && !downloadDropdownRef.current.contains(e.target as Node)) {
        setDownloadDropdownOpen(false);
      }
    };
    if (downloadDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [downloadDropdownOpen]);

  const [generatePublicLink, { isLoading: isGeneratingLink }] = useGeneratePublicLinkMutation();
  const [removePublicLink, { isLoading: isRemovingLink }] = useRemovePublicLinkMutation();

  const handleShare = async () => {
    if (!user) {
      alert("Please login to share your resume.");
      return;
    }
    
    setIsShareModalOpen(true);
  };

  const handleCreateCustomLink = async (customLink: string) => {
    if (!user || !activeResumeId) return;
    try {
      const result = await generatePublicLink({ uid: user.uid, resumeId: activeResumeId, customLinkId: customLink }).unwrap();
      dispatch(setPublicLink(result));
      const url = `${window.location.origin}/s/${result}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      setIsShareModalOpen(false);
    } catch (err: any) {
      console.error("Failed to generate link", err);
      alert(err.message || "Failed to generate public link.");
    }
  };

  const handleRemoveLink = async () => {
    if (!user || !activeResumeId || !resume.publicLink) return;
    try {
      await removePublicLink({ uid: user.uid, resumeId: activeResumeId, currentLinkId: resume.publicLink }).unwrap();
      dispatch(setPublicLink('')); // Clear from Redux state
      setIsShareModalOpen(false);
    } catch (err: any) {
      console.error("Failed to remove link", err);
      alert("Failed to remove public link.");
    }
  };

  const handlePreview = async () => {
    setPreviewing(true);
    // Add small delay to ensure UI updates and loading state is visible
    await new Promise((r) => setTimeout(r, 150));
    const url = await generatePdfUrl(resume);
    if (url) {
      setPdfPreviewUrl(url);
      setIsPreviewModalOpen(true);
    }
    setPreviewing(false);
  };

  const handleClosePreviewModal = () => {
    setIsPreviewModalOpen(false);
    if (pdfPreviewUrl) {
      setTimeout(() => {
        URL.revokeObjectURL(pdfPreviewUrl);
        setPdfPreviewUrl(null);
      }, 300);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    await new Promise((r) => setTimeout(r, 300));
    
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
    
    await exportPdf(resume, {
      filename: `${resumeTitle}_v0.1_${timestamp}.pdf`,
    });
    setDownloading(false);
  };

  const tabs: { id: AppMode; label: string; icon: React.ReactNode }[] = [
    { id: 'editor', label: 'Editor', icon: <FileEdit size={14} /> },
    { id: 'preview', label: 'Resume', icon: <Eye size={14} /> },
    { id: 'portfolio', label: 'Portfolio', icon: <Globe size={14} /> },
  ];

  return (
    <header className="min-h-14 h-auto py-2 sm:py-3 bg-[var(--sidebar-bg)] border-b border-[var(--border-color)] flex flex-col xl:flex-row items-center justify-between px-2 sm:px-4 shrink-0 z-50 gap-y-3 gap-x-2 relative w-full">
      
      {/* Mobile Wrapper for Top Row */}
      <div className="flex items-center justify-between gap-3 sm:gap-4 w-full overflow-x-auto hide-scrollbar xl:contents">
        
        {/* 1. Logo */}
        <div className="flex items-center gap-2.5 min-w-max xl:order-1">
          <Link to="/dashboard" className="w-10 h-10 md:w-8 md:h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 hover:opacity-80 transition-opacity shrink-0">
          <Zap className="w-5 h-5 md:w-[18px] md:h-[18px]" fill="currentColor" />
        </Link>
        <Link to="/dashboard" className="text-sm font-semibold text-[var(--text-primary)] hidden md:block shrink-0 hover:opacity-80 transition-opacity">zapCV</Link>
        {user ? (
            <div data-tour-step="resume-switcher" className="hidden md:flex items-center gap-1 min-w-0 shrink">
                <ChevronRight size={12} className="text-[var(--text-muted)] shrink-0" />
                <ResumeSwitcher />
            </div>
        ) : (
            <div className="flex items-center gap-1 min-w-0 shrink">
                <ChevronRight size={12} className="text-[var(--text-muted)] hidden md:block shrink-0" />
                <span className="text-sm text-[var(--text-muted)] hidden sm:block truncate max-w-32 lg:max-w-48">
                  {resume.personal.name || 'Untitled'}
                </span>
            </div>
        )}
        </div>
        
        {/* 3. Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 justify-center min-w-max xl:order-3">
          {/* Network & Cloud sync status — always rendered to prevent layout shift */}
          <NetworkSyncStatus />

          {/* AI Generate / Refine */}
          <button
            data-tour-step="ai-generate"
            onClick={() => {
              const targetMode = isResumeEmpty(resume) ? 'generate' : 'refine';
              dispatch(toggleGenerateModal({ open: true, mode: targetMode }));
            }}
            disabled={isLoading}
            title={isResumeEmpty(resume) ? "Generate Resume with AI" : "Refine Resume with AI"}
            className={`flex items-center justify-center gap-1.5 w-10 h-10 md:w-8 md:h-8 xl:w-auto xl:h-auto xl:px-3 xl:py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${
              isResumeEmpty(resume)
                ? 'text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 border border-indigo-500/30'
                : 'text-teal-400 hover:text-teal-300 hover:bg-teal-500/10 border border-teal-500/30'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {isResumeEmpty(resume) ? <Sparkles size={14} /> : <Zap size={14} />}
            <span className="hidden xl:inline whitespace-nowrap">
              {isResumeEmpty(resume) ? 'AI Generate' : 'AI Refine'}
            </span>
          </button>



          {/* Theme toggle */}
          <button
            onClick={cycleTheme}
            disabled={isLoading}
            title={`Theme: ${THEME_LABELS[themeMode]} — click to cycle`}
            className={`hidden sm:flex shrink-0 w-10 h-10 md:w-8 md:h-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {THEME_ICONS[themeMode]}
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              data-tour-step="share-button"
              onClick={handleShare}
              disabled={isGeneratingLink || isLoading}
              title="Share Resume"
              className={`flex items-center justify-center gap-2 w-10 h-10 md:w-8 md:h-8 xl:w-auto xl:h-auto xl:px-3 xl:py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm border ${
                dataLoading
                  ? 'opacity-50 cursor-not-allowed'
                  : 'cursor-pointer'
              } ${
                copied 
                  ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100' 
                  : 'text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border-[var(--border-color)]'
              }`}
            >
              {copied ? <Check size={14} /> : <Share2 size={14} />}
              <span className="hidden xl:inline whitespace-nowrap">{copied ? 'Copied!' : isGeneratingLink ? 'Generating…' : 'Share'}</span>
            </button>

            <div data-tour-step="download-pdf" className="relative flex" ref={downloadDropdownRef}>
              <button
                onClick={handleDownload}
                disabled={downloading || isLoading}
                className={`flex items-center justify-center gap-2 w-10 h-10 md:w-8 md:h-8 xl:w-auto xl:h-auto xl:px-3 xl:py-1.5 rounded-l-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 transition-all shadow-lg shadow-indigo-500/20 border border-indigo-500/30 ${isLoading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <Download size={14} />
                <span className="hidden xl:inline whitespace-nowrap">{downloading ? 'Exporting…' : 'Download PDF'}</span>
              </button>
              <div className="w-[1px] bg-indigo-500/40 my-1 z-10"></div>
              <button
                onClick={() => setDownloadDropdownOpen((p) => !p)}
                disabled={downloading || previewing || isLoading}
                className={`flex items-center justify-center w-8 h-10 md:w-6 md:h-8 rounded-r-lg text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 transition-all shadow-lg shadow-indigo-500/20 border border-indigo-500/30 border-l-0 ${isLoading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <ChevronDown size={14} />
              </button>

              {downloadDropdownOpen && (
                <div
                  className="absolute right-0 top-full mt-1.5 w-40 rounded-xl border border-[var(--border-color)] shadow-2xl z-[100] overflow-hidden"
                  style={{ background: 'var(--panel-bg)' }}
                >
                  <div className="p-1.5">
                    <button
                      onClick={() => {
                        setDownloadDropdownOpen(false);
                        handlePreview();
                      }}
                      disabled={previewing}
                      className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all cursor-pointer"
                    >
                      <FileText size={13} />
                      {previewing ? 'Loading Preview…' : 'Preview PDF'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Settings & Login */}
          <div className="h-4 w-px bg-[var(--border-color)] mx-1 hidden sm:block shrink-0"></div>
          <button
            onClick={() => openSettings()}
            disabled={isLoading}
            title="Settings"
            className={`shrink-0 w-10 h-10 md:w-8 md:h-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <Settings size={15} />
          </button>
          <div className="shrink-0">
            <LoginButton />
          </div>
        </div>
      </div>

      {/* 2. Mode Tabs */}
      <div className="flex justify-center w-full xl:w-auto xl:flex-1 xl:order-2">
        <nav data-tour-step="mode-tabs" className="flex items-center bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl p-1 gap-1 w-full justify-center lg:w-auto shrink-0">
          {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setMode(tab.id)}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-4 py-2 md:px-3 md:py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex-1 justify-center md:flex-none ${
              dataLoading
                ? 'opacity-50 cursor-not-allowed'
                : 'cursor-pointer'
            } ${
              mode === tab.id
                ? 'bg-indigo-600 text-white shadow'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
            }`}
          >
            {tab.icon}
            <span className="hidden md:inline">{tab.label}</span>
          </button>
        ))}
        </nav>
      </div>

      <PdfPreviewModal
        isOpen={isPreviewModalOpen}
        onClose={handleClosePreviewModal}
        pdfUrl={pdfPreviewUrl}
        filename={`${resumeTitle}.pdf`}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onSubmit={handleCreateCustomLink}
        isSubmitting={isGeneratingLink || isRemovingLink}
        currentLink={resume.publicLink}
        onRemoveLink={handleRemoveLink}
      />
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
      {generateModalOpen && createPortal(
        <Suspense fallback={null}>
          <AIResumeModal />
        </Suspense>,
        document.body
      )}
    </header>
  );
}
