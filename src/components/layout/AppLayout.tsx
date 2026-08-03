import { useSelector } from 'react-redux';
import { useSearchParams, useParams } from 'react-router-dom';
import { Toolbar } from './Toolbar';
import { EditorSidebar } from '../editor/EditorSidebar';
import { ResumePreview } from '../preview/ResumePreview';
import { PortfolioView } from '../portfolio/PortfolioView';
import { PreviewScaler } from '../preview/PreviewScaler';
import { DesignToolbar } from '../preview/DesignToolbar';
import { AppFooter } from './AppFooter';
import { SaveErrorBanner } from './SaveErrorBanner';
import { usePanelResize } from '../../hooks/usePanelResize';
import { EditorSkeleton, PreviewModeSkeleton, PortfolioSkeleton } from '../shared/SkeletonLoader';
import { useZoom } from '../../hooks/useZoom';
import { ZoomControls } from '../shared/ZoomControls';
import type { RootState } from '../../store';
import type { AppMode } from '../../types/resume';
import type { ThemeMode } from '../../hooks/useTheme';
import { trackModeSwitch } from '../../services/analyticsService';
import { useAuth } from '../../context/AuthContext';
import { GuidedTour } from '../shared/GuidedTour';
import { useMobilePreview } from '../../hooks/useMobilePreview';
import { FileText, X } from 'lucide-react';

export function AppLayout({ themeMode, cycleTheme }: { themeMode: ThemeMode; cycleTheme: () => void }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode') as AppMode | null;
  const mode: AppMode = modeParam && ['editor', 'preview', 'portfolio'].includes(modeParam) ? modeParam : 'editor';

  const setMode = (newMode: AppMode) => {
    trackModeSwitch(newMode);
    setSearchParams((prev) => {
      prev.set('mode', newMode);
      return prev;
    }, { replace: true });
  };

  const resume = useSelector((state: RootState) => state.resume.data);
  const dataLoading = useSelector((state: RootState) => state.resume.dataLoading);
  const activeResumeId = useSelector((state: RootState) => state.resumeManager.activeResumeId);
  
  const { panelWidth, isResizing, startResizing } = usePanelResize();
  
  const { zoom, setZoom, autoScale, setAutoScale, containerRef: previewContainerRef } = useZoom();

  const { loading: authLoading } = useAuth();
  const { id: routeResumeId } = useParams<{ id: string }>();
  
  const isSwitching = routeResumeId ? routeResumeId !== activeResumeId : false;
  const isLoading = dataLoading || authLoading || isSwitching;

  const { isPreviewOpen, setIsPreviewOpen, isMobile } = useMobilePreview();

  return (
    <div className="flex flex-col fixed inset-0 overflow-hidden bg-[var(--editor-bg)]">
      <Toolbar mode={mode} setMode={setMode} themeMode={themeMode} cycleTheme={cycleTheme} />
      <SaveErrorBanner />
      <GuidedTour />
      <main className="flex-1 overflow-hidden relative">
        {mode === 'editor' && (
          isLoading ? (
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
                data-tour-step="live-preview"
                className={`hidden md:flex flex-col flex-1 bg-[var(--content-bg)] ${isResizing ? 'select-none pointer-events-none' : ''}`}
              >
                <div className="flex flex-wrap items-center justify-between px-4 lg:px-6 py-3 border-b border-[var(--border-color)] bg-[var(--editor-bg)] z-10 gap-y-4 gap-x-2">
                  <div className="flex items-center min-w-max order-1">
                    <span className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest whitespace-nowrap">Live Preview</span>
                  </div>
                
                  <div className="flex justify-center order-3 w-full xl:order-2 xl:w-auto xl:flex-1">
                    <DesignToolbar />
                  </div>

                  <div className="flex items-center justify-end gap-2 sm:gap-4 order-2 xl:order-3 min-w-max">
                    <ZoomControls zoom={zoom} setZoom={setZoom} autoScale={autoScale} />

                    <div className="hidden sm:flex items-center gap-2 shrink-0">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">Auto-updating</span>
                    </div>
                  </div>
                </div>

                <div ref={previewContainerRef} className="flex-1 overflow-auto relative">
                  <div className="py-6 flex justify-center w-full relative">
                    <PreviewScaler maxWidth={800} zoom={zoom} onAutoScaleChange={setAutoScale}>
                      <div className="shadow-2xl rounded-sm overflow-hidden bg-white w-full" style={{ minHeight: '1131px' }}>
                        <ResumePreview resume={resume} isEditable />
                      </div>
                    </PreviewScaler>
                  </div>
                </div>
              </div>
              
              {/* Mobile FAB to open preview */}
              {isMobile && (
                <button
                  onClick={() => setIsPreviewOpen(true)}
                  className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+24px)] right-6 z-40 bg-indigo-600 text-white p-4 rounded-full shadow-2xl flex items-center justify-center hover:bg-indigo-500 active:scale-95 transition-all"
                  aria-label="Preview Resume"
                >
                  <FileText size={24} />
                </button>
              )}

              {/* Mobile Preview Bottom Sheet Overlay */}
              {isMobile && isPreviewOpen && (
                <div className="fixed inset-0 z-50 flex flex-col bg-black/60 backdrop-blur-sm bottom-sheet-up">
                  <div className="flex-1" onClick={() => setIsPreviewOpen(false)} />
                  <div className="bg-[var(--content-bg)] rounded-t-3xl overflow-hidden flex flex-col h-[90vh] shadow-2xl relative border-t border-[var(--border-color)]">
                    <div className="flex items-center justify-center px-4 py-3 border-b border-[var(--border-color)] bg-[var(--editor-bg)] relative">
                      <DesignToolbar />
                      <button onClick={() => setIsPreviewOpen(false)} className="absolute right-4 p-2 rounded-full bg-[var(--hover-overlay)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                        <X size={18} />
                      </button>
                    </div>
                    <div ref={previewContainerRef} className="flex-1 overflow-auto p-4 flex justify-center pb-[env(safe-area-inset-bottom,20px)]">
                      <PreviewScaler maxWidth={800} zoom="auto">
                         <div className="shadow-xl rounded-sm overflow-hidden bg-white w-full mx-auto" style={{ minHeight: '1131px' }}>
                          <ResumePreview resume={resume} />
                        </div>
                      </PreviewScaler>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        )}

        {mode === 'preview' && (
          isLoading ? (
            <PreviewModeSkeleton />
          ) : (
            <div ref={previewContainerRef} className="h-full overflow-auto bg-[var(--content-bg)] py-10 relative">
              <PreviewScaler maxWidth={800} zoom={zoom} onAutoScaleChange={setAutoScale}>
                <div className="shadow-2xl rounded-sm overflow-hidden bg-white w-full mx-auto" style={{ minHeight: '1131px' }}>
                  <ResumePreview resume={resume} />
                </div>
              </PreviewScaler>
              <div className="fixed bottom-6 right-6 z-50">
                <ZoomControls zoom={zoom} setZoom={setZoom} autoScale={autoScale} className="bg-[var(--panel-bg)] shadow-xl" />
              </div>
            </div>
          )
        )}

        {mode === 'portfolio' && (
          isLoading ? (
            <PortfolioSkeleton />
          ) : (
            <div className="h-full overflow-y-auto">
              <PortfolioView resume={resume} />
            </div>
          )
        )}
      </main>
      <div className={`${isMobile && mode === 'editor' ? 'hidden' : 'block'}`}>
        <AppFooter />
      </div>
    </div>
  );
}
