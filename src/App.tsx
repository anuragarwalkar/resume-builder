import { useState } from 'react';
import {
  FileEdit,
  Eye,
  Globe,
  Download,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { ResumeProvider, useResume } from './context/ResumeContext';
import { EditorSidebar } from './components/editor/EditorSidebar';
import { ResumePreview } from './components/preview/ResumePreview';
import { PortfolioView } from './components/portfolio/PortfolioView';
import { usePdfExport } from './hooks/usePdfExport';
import type { AppMode } from './types/resume';

function Toolbar({ mode, setMode }: { mode: AppMode; setMode: (m: AppMode) => void }) {
  const { resume } = useResume();
  const { exportPdf } = usePdfExport();
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    await new Promise((r) => setTimeout(r, 300));
    await exportPdf('resume-preview', {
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
    <header className="h-14 bg-[#16161d] border-b border-[#2d2d3d] flex items-center justify-between px-4 shrink-0 z-50">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Layers size={14} className="text-white" />
        </div>
        <span className="text-sm font-semibold text-slate-200 hidden sm:block">Portfolio Editor</span>
        <ChevronRight size={12} className="text-slate-600 hidden sm:block" />
        <span className="text-sm text-slate-500 hidden sm:block truncate max-w-48">
          {resume.personal.name || 'Untitled'}
        </span>
      </div>

      <nav className="flex items-center bg-[#0f0f14] border border-[#2d2d3d] rounded-xl p-1 gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setMode(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
              mode === tab.id
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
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

function AppContent() {
  const [mode, setMode] = useState<AppMode>('editor');
  const { resume } = useResume();

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Toolbar mode={mode} setMode={setMode} />
      <main className="flex-1 overflow-hidden">
        {mode === 'editor' && (
          <div className="flex h-full">
            <EditorSidebar />
            <div className="flex-1 overflow-y-auto bg-[#0a0a10]">
              <div className="flex items-center justify-between px-6 py-3 border-b border-[#2d2d3d] bg-[#0f0f14] sticky top-0 z-10">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Live Preview</span>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-xs text-slate-600">Auto-updating</span>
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
          <div className="h-full overflow-y-auto bg-[#0a0a10] flex flex-col items-center py-10 px-4">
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
  return (
    <ResumeProvider>
      <AppContent />
    </ResumeProvider>
  );
}

export default App;
