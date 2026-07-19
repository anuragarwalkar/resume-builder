import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Toolbar } from './Toolbar';
import { EditorSidebar } from '../editor/EditorSidebar';
import { ResumePreview } from '../preview/ResumePreview';
import { PortfolioView } from '../portfolio/PortfolioView';
import { PreviewScaler } from '../preview/PreviewScaler';
import { DesignToolbar } from '../preview/DesignToolbar';
import { AppFooter } from './AppFooter';
import { usePanelResize } from '../../hooks/usePanelResize';
import type { RootState } from '../../store';
import type { AppMode } from '../../types/resume';
import type { ThemeMode } from '../../hooks/useTheme';

export function AppLayout({ themeMode, cycleTheme }: { themeMode: ThemeMode; cycleTheme: () => void }) {
  const [mode, setMode] = useState<AppMode>('editor');
  const resume = useSelector((state: RootState) => state.resume.data);
  const dataLoading = useSelector((state: RootState) => state.resume.dataLoading);
  
  const { panelWidth, isResizing, startResizing } = usePanelResize();

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Toolbar mode={mode} setMode={setMode} themeMode={themeMode} cycleTheme={cycleTheme} />
      <main className="flex-1 overflow-hidden relative">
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
            <div className={`hidden md:block flex-1 overflow-auto bg-[var(--content-bg)] ${isResizing ? 'select-none pointer-events-none' : ''}`}>
              <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border-color)] bg-[var(--editor-bg)] sticky top-0 z-10">
                <span className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest w-[140px]">Live Preview</span>
                
                <div className="flex-1 flex justify-center">
                  <DesignToolbar />
                </div>

                <div className="flex items-center justify-end gap-2 w-[140px]">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-xs text-[var(--text-muted)]">Auto-updating</span>
                </div>
              </div>
              <div className="py-6 flex justify-center w-full relative">
                <PreviewScaler maxWidth={800}>
                  <div className="shadow-2xl rounded-sm overflow-hidden bg-white w-full min-h-[1131px]">
                    <ResumePreview resume={resume} isEditable />
                  </div>
                </PreviewScaler>
              </div>
            </div>
          </div>
        )}

        {mode === 'preview' && (
          <div className="h-full overflow-auto bg-[var(--content-bg)] py-10">
            <PreviewScaler maxWidth={800}>
              <div className="shadow-2xl rounded-sm overflow-hidden bg-white w-full min-h-[1131px] mx-auto">
                <ResumePreview resume={resume} />
              </div>
            </PreviewScaler>
          </div>
        )}

        {mode === 'portfolio' && (
          <div className="h-full overflow-y-auto">
            <PortfolioView resume={resume} />
          </div>
        )}
      </main>
      <AppFooter />
    </div>
  );
}
