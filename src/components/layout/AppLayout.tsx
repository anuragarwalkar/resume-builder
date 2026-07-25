import { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Toolbar } from './Toolbar';
import { EditorSidebar } from '../editor/EditorSidebar';
import { ResumePreview } from '../preview/ResumePreview';
import { PortfolioView } from '../portfolio/PortfolioView';
import { PreviewScaler } from '../preview/PreviewScaler';
import { DesignToolbar } from '../preview/DesignToolbar';
import { AppFooter } from './AppFooter';
import { usePanelResize } from '../../hooks/usePanelResize';
import { EditorSkeleton, PreviewModeSkeleton, PortfolioSkeleton } from '../shared/SkeletonLoader';
import type { RootState } from '../../store';
import type { AppMode } from '../../types/resume';
import type { ThemeMode } from '../../hooks/useTheme';

export function AppLayout({ themeMode, cycleTheme }: { themeMode: ThemeMode; cycleTheme: () => void }) {
  const [mode, setMode] = useState<AppMode>('editor');
  const resume = useSelector((state: RootState) => state.resume.data);
  const dataLoading = useSelector((state: RootState) => state.resume.dataLoading);
  
  const { panelWidth, isResizing, startResizing } = usePanelResize();
  
  const [zoom, setZoom] = useState<number | 'auto'>('auto');
  const [autoScale, setAutoScale] = useState<number>(1);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = previewContainerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        // Adjust zoom speed based on delta (typically around 100 per tick for mouse wheel)
        const delta = e.deltaY * -0.002; 
        setZoom(prev => {
          const current = prev === 'auto' ? autoScale : prev;
          return Math.max(0.2, Math.min(2, current + delta));
        });
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [autoScale]);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Toolbar mode={mode} setMode={setMode} themeMode={themeMode} cycleTheme={cycleTheme} />
      <main className="flex-1 overflow-hidden relative">
        {mode === 'editor' && (
          dataLoading ? (
            <EditorSkeleton panelWidth={panelWidth} />
          ) : (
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
              <div 
                ref={previewContainerRef}
                className={`hidden md:block flex-1 overflow-auto bg-[var(--content-bg)] ${isResizing ? 'select-none pointer-events-none' : ''}`}
              >
                <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border-color)] bg-[var(--editor-bg)] sticky top-0 z-10">
                  <div className="flex-1 flex items-center">
                    <span className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest">Live Preview</span>
                  </div>
                
                  <div className="flex-none flex justify-center">
                    <DesignToolbar />
                  </div>

                  <div className="flex-1 flex items-center justify-end gap-4">
                    <div className="flex items-center gap-1.5 bg-[var(--content-bg)] rounded-lg border border-[var(--border-color)] px-1.5 py-1">
                      <button 
                        onClick={() => setZoom(prev => Math.max(0.2, (prev === 'auto' ? autoScale : prev) - 0.1))} 
                        className="p-1 hover:bg-slate-200/50 rounded text-slate-500 transition-colors"
                        title="Zoom Out"
                      >
                        <ZoomOut size={14} />
                      </button>
                      <span className="text-xs font-medium w-11 text-center select-none text-[var(--text-primary)]">
                        {Math.round((zoom === 'auto' ? autoScale : zoom) * 100)}%
                      </span>
                      <button 
                        onClick={() => setZoom(prev => Math.min(2, (prev === 'auto' ? autoScale : prev) + 0.1))} 
                        className="p-1 hover:bg-slate-200/50 rounded text-slate-500 transition-colors"
                        title="Zoom In"
                      >
                        <ZoomIn size={14} />
                      </button>
                      <div className="w-px h-3 bg-[var(--border-color)] mx-0.5"></div>
                      <button 
                        onClick={() => setZoom('auto')} 
                        className={`p-1 rounded transition-colors ${zoom === 'auto' ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/20 dark:text-indigo-400' : 'text-slate-500 hover:bg-slate-200/50'}`} 
                        title="Fit to Width"
                      >
                        <Maximize size={14} />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">Auto-updating</span>
                    </div>
                  </div>
                </div>
                <div className="py-6 flex justify-center w-full relative">
                  <PreviewScaler maxWidth={800} zoom={zoom} onAutoScaleChange={setAutoScale}>
                    <div className="shadow-2xl rounded-sm overflow-hidden bg-white w-full" style={{ minHeight: '1131px' }}>
                      <ResumePreview resume={resume} isEditable />
                    </div>
                  </PreviewScaler>
                </div>
              </div>
            </div>
          )
        )}

        {mode === 'preview' && (
          dataLoading ? (
            <PreviewModeSkeleton />
          ) : (
            <div className="h-full overflow-auto bg-[var(--content-bg)] py-10">
              <PreviewScaler maxWidth={800}>
                <div className="shadow-2xl rounded-sm overflow-hidden bg-white w-full mx-auto" style={{ minHeight: '1131px' }}>
                  <ResumePreview resume={resume} />
                </div>
              </PreviewScaler>
            </div>
          )
        )}

        {mode === 'portfolio' && (
          dataLoading ? (
            <PortfolioSkeleton />
          ) : (
            <div className="h-full overflow-y-auto">
              <PortfolioView resume={resume} />
            </div>
          )
        )}
      </main>
      <AppFooter />
    </div>
  );
}
