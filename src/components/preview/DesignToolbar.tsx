import { Palette, Type, LayoutTemplate, Heading, List, LayoutGrid, ScanSearch } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { useDesignToolbar } from '../../hooks/useDesignToolbar';
import {
  TemplateSelector,
  AccentColorSelector,
  FontFamilySelector,
  FontSizeSelector,
  SkillsLayoutSelector
} from '../shared/DesignSelectors';
import { LayoutCustomizer } from '../shared/LayoutCustomizer';
import { MenuWrapper } from '../shared/MenuWrapper';
import { useATSAnalyzer } from '../../hooks/useATSAnalyzer';

const ATSScorePanel = lazy(() => import('../editor/ATSScorePanel').then(m => ({ default: m.ATSScorePanel })));

export function DesignToolbar() {
  const {
    activeMenu,
    containerRef,
    toggleMenu,
  } = useDesignToolbar();
  const { result } = useATSAnalyzer();

  return (
    <div className="relative z-50" ref={containerRef}>
      <div className="flex bg-[var(--editor-bg)]/90 shadow-sm rounded-xl p-1 gap-1 border border-[var(--border-color)] overflow-x-auto md:overflow-visible max-w-[calc(100vw-4rem)] sm:max-w-full hide-scrollbar">
        
        {/* Templates */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('templates')}
            className={`flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg transition-all shrink-0 ${activeMenu === 'templates' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Template"
          >
            <LayoutTemplate size={16} />
            <span className="hidden sm:inline text-xs font-medium">Template</span>
          </button>
          <MenuWrapper isOpen={activeMenu === 'templates'} onClose={() => toggleMenu(null)} desktopClassName="md:left-0 md:w-[432px] lg:w-[648px] md:px-2 md:py-3 md:max-h-[76vh]">
            <div className="w-full md:w-auto">
              <TemplateSelector onSelect={() => toggleMenu(null)} layout="grid" />
            </div>
          </MenuWrapper>
        </div>

        {/* Section Layout */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('section-layout')}
            className={`flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg transition-all shrink-0 ${activeMenu === 'section-layout' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Customize Layout"
          >
            <LayoutGrid size={16} />
            <span className="hidden sm:inline text-xs font-medium">Layout</span>
          </button>
          <MenuWrapper isOpen={activeMenu === 'section-layout'} onClose={() => toggleMenu(null)} desktopClassName="md:left-1/2 md:-ml-[210px] md:w-[420px]">
            <div className="w-full">
              <LayoutCustomizer />
            </div>
          </MenuWrapper>
        </div>

        {/* Colors */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('colors')}
            className={`flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg transition-all shrink-0 ${activeMenu === 'colors' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Theme Color"
          >
            <Palette size={16} />
            <span className="hidden sm:inline text-xs font-medium">Theme</span>
          </button>
          <MenuWrapper isOpen={activeMenu === 'colors'} onClose={() => toggleMenu(null)} desktopClassName="md:left-1/2 md:-translate-x-1/2 md:w-[240px]">
            <div className="w-full">
              <AccentColorSelector />
            </div>
          </MenuWrapper>
        </div>

        {/* Fonts */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('fonts')}
            className={`flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg transition-all shrink-0 ${activeMenu === 'fonts' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Font Family"
          >
            <Type size={16} />
            <span className="hidden sm:inline text-xs font-medium">Font</span>
          </button>
          <MenuWrapper isOpen={activeMenu === 'fonts'} onClose={() => toggleMenu(null)} desktopClassName="md:left-1/2 md:-translate-x-1/2 md:w-[240px]">
            <div className="w-full">
              <FontFamilySelector />
            </div>
          </MenuWrapper>
        </div>

        {/* Font Size */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('size')}
            className={`flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg transition-all shrink-0 ${activeMenu === 'size' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Font Size"
          >
            <Heading size={16} />
            <span className="hidden sm:inline text-xs font-medium">Size</span>
          </button>
          <MenuWrapper isOpen={activeMenu === 'size'} onClose={() => toggleMenu(null)} desktopClassName="md:left-1/2 md:-translate-x-1/2 md:w-[280px]">
            <div className="w-full">
              <FontSizeSelector />
            </div>
          </MenuWrapper>
        </div>

        {/* Skills Layout */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('layout')}
            className={`flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg transition-all shrink-0 ${activeMenu === 'layout' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Skills Layout"
          >
            <List size={16} />
            <span className="hidden sm:inline text-xs font-medium">Format</span>
          </button>
          <MenuWrapper isOpen={activeMenu === 'layout'} onClose={() => toggleMenu(null)} desktopClassName="md:left-1/2 md:-translate-x-1/2 md:w-[280px]">
            <div className="w-full">
              <SkillsLayoutSelector />
            </div>
          </MenuWrapper>
        </div>

        {/* ATS Score */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('ats')}
            className={`flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg transition-all shrink-0 ${activeMenu === 'ats' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="ATS Score Analysis"
          >
            <ScanSearch size={16} />
            <span className="hidden sm:inline text-xs font-medium">
              {result ? `${result.overallScore}% ${result.grade}` : 'ATS'}
            </span>
          </button>
          <MenuWrapper isOpen={activeMenu === 'ats'} onClose={() => toggleMenu(null)} mobileHeight="90vh" desktopClassName="md:right-0 md:left-auto md:w-[500px]">
            <div className="w-full h-[calc(90vh-40px)] md:h-[600px] flex flex-col">
              <div className="flex-1 overflow-hidden">
                <Suspense fallback={<div className="h-full flex items-center justify-center"><ScanSearch size={24} className="animate-pulse text-indigo-300" /></div>}>
                  <ATSScorePanel />
                </Suspense>
              </div>
            </div>
          </MenuWrapper>
        </div>

      </div>
    </div>
  );
}
