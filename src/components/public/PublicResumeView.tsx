import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, FileText, Globe, Loader2, AlertCircle } from 'lucide-react';
import { useGetPublicResumeQuery } from '../../store/resumeApi';
import { ResumePreview } from '../preview/ResumePreview';
import { PortfolioView } from '../portfolio/PortfolioView';
import { PreviewScaler } from '../preview/PreviewScaler';
import { AppFooter } from '../layout/AppFooter';
import { usePdfExport } from '../../hooks/usePdfExport';
import { useTheme } from '../../hooks/useTheme';

export function PublicResumeView() {
  const { linkId } = useParams<{ linkId: string }>();
  const { data: resume, isLoading, isError } = useGetPublicResumeQuery(linkId || '', {
    skip: !linkId,
  });
  
  const [viewMode, setViewMode] = useState<'resume' | 'portfolio'>('resume');
  const { exportPdf } = usePdfExport();
  const [downloading, setDownloading] = useState(false);
  // Theme is applied globally by AppLayout in the builder, but here we can just use the hook to ensure it's loaded if needed.
  useTheme();

  const handleDownload = async () => {
    if (!resume) return;
    setDownloading(true);
    await new Promise((r) => setTimeout(r, 300));
    await exportPdf(resume, {
      filename: `${resume.personal.name.replace(/\s+/g, '_') || 'resume'}.pdf`,
    });
    setDownloading(false);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--content-bg)]">
        <div className="flex items-center gap-3 px-6 py-4 rounded-xl border border-[var(--border-color)] bg-[var(--panel-bg)] shadow-2xl">
          <Loader2 size={20} className="animate-spin text-indigo-500" />
          <span className="text-sm font-medium text-[var(--text-secondary)]">Loading resume…</span>
        </div>
      </div>
    );
  }

  if (isError || !resume) {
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
      {/* Public Header */}
      <header className="h-14 bg-[var(--sidebar-bg)] border-b border-[var(--border-color)] flex items-center justify-between px-4 shrink-0 z-50">
        <div className="flex items-center gap-2.5 w-1/3 justify-start">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <FileText size={14} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-[var(--text-primary)] hidden md:block shrink-0">
            {resume.personal.name}'s Resume
          </span>
        </div>

        <nav className="flex items-center justify-center w-1/3">
          <div className="flex items-center bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl p-1 gap-1">
          <button
            onClick={() => setViewMode('resume')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
              viewMode === 'resume'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
            }`}
          >
            <FileText size={14} />
            <span className="hidden sm:inline">Resume</span>
          </button>
          <button
            onClick={() => setViewMode('portfolio')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
              viewMode === 'portfolio'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
            }`}
          >
            <Globe size={14} />
            <span className="hidden sm:inline">Portfolio</span>
          </button>
          </div>
        </nav>

        <div className="flex items-center gap-2 w-1/3 justify-end">
          {viewMode === 'resume' && (
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 transition-all cursor-pointer shadow-lg shadow-indigo-500/20 border border-indigo-500/30"
            >
              <Download size={13} />
              <span className="hidden sm:inline">{downloading ? 'Exporting…' : 'Download PDF'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Content Area */}
      <main className="flex-1 overflow-hidden relative bg-[var(--content-bg)] flex flex-col">
        {viewMode === 'resume' ? (
          <div className="flex-1 overflow-y-auto py-10 w-full">
            <PreviewScaler maxWidth={800}>
              <div className="shadow-2xl rounded-sm overflow-hidden bg-white w-full min-h-[1131px] mx-auto">
                <ResumePreview resume={resume} />
              </div>
            </PreviewScaler>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto w-full">
            <PortfolioView resume={resume} />
          </div>
        )}
      </main>
      <AppFooter />
    </div>
  );
}
