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
      <div className="flex bg-[var(--editor-bg)]/90 shadow-sm rounded-xl p-1 gap-1 border border-[var(--border-color)]">
        
        {/* Templates */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('templates')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all ${activeMenu === 'templates' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Template"
          >
            <LayoutTemplate size={16} />
            <span className="text-xs font-medium">Template</span>
          </button>
          {activeMenu === 'templates' && (
            <div className="absolute top-full left-0 mt-3 p-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-auto max-w-[90vw] md:max-w-[720px] overflow-hidden">
              <TemplateSelector onSelect={() => toggleMenu(null)} />
            </div>
          )}
        </div>

        {/* Section Layout */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('section-layout')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all ${activeMenu === 'section-layout' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Customize Layout"
          >
            <LayoutGrid size={16} />
            <span className="text-xs font-medium">Layout</span>
          </button>
          {activeMenu === 'section-layout' && (
            <div className="absolute top-full left-1/2 -ml-[210px] mt-3 p-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-[420px] z-50">
              <LayoutCustomizer />
            </div>
          )}
        </div>

        {/* Colors */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('colors')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all ${activeMenu === 'colors' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Theme Color"
          >
            <Palette size={16} />
            <span className="text-xs font-medium">Theme</span>
          </button>
          {activeMenu === 'colors' && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-[240px]">
              <AccentColorSelector />
            </div>
          )}
        </div>

        {/* Fonts */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('fonts')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all ${activeMenu === 'fonts' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Font Family"
          >
            <Type size={16} />
            <span className="text-xs font-medium">Font</span>
          </button>
          {activeMenu === 'fonts' && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-[240px]">
              <FontFamilySelector />
            </div>
          )}
        </div>

        {/* Font Size */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('size')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all ${activeMenu === 'size' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Font Size"
          >
            <Heading size={16} />
            <span className="text-xs font-medium">Size</span>
          </button>
          {activeMenu === 'size' && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-[280px]">
              <FontSizeSelector />
            </div>
          )}
        </div>

        {/* Skills Layout */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('layout')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all ${activeMenu === 'layout' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Skills Layout"
          >
            <List size={16} />
            <span className="text-xs font-medium">Format</span>
          </button>
          {activeMenu === 'layout' && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-[280px]">
              <SkillsLayoutSelector />
            </div>
          )}
        </div>

        {/* ATS Score */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('ats')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all ${activeMenu === 'ats' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="ATS Score Analysis"
          >
            <ScanSearch size={16} />
            <span className="text-xs font-medium">
              {result ? `${result.overallScore}% ${result.grade}` : 'ATS'}
            </span>
          </button>
          {activeMenu === 'ats' && (
            <div className="absolute top-full right-0 mt-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-[500px] z-50 h-[600px] overflow-hidden flex flex-col">
              <div className="flex-1 p-4 overflow-hidden">
                <Suspense fallback={<div className="h-full flex items-center justify-center"><ScanSearch size={24} className="animate-pulse text-indigo-300" /></div>}>
                  <ATSScorePanel />
                </Suspense>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
