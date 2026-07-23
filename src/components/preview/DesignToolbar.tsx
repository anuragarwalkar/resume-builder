import { Palette, Type, LayoutTemplate, Heading, List, LayoutGrid } from 'lucide-react';
import { useDesignToolbar } from '../../hooks/useDesignToolbar';
import {
  TemplateSelector,
  AccentColorSelector,
  FontFamilySelector,
  FontSizeSelector,
  SkillsLayoutSelector
} from '../shared/DesignSelectors';
import { LayoutCustomizer } from '../shared/LayoutCustomizer';

export function DesignToolbar() {
  const {
    activeMenu,
    containerRef,
    toggleMenu,
  } = useDesignToolbar();

  return (
    <div className="relative z-50" ref={containerRef}>
      <div className="flex bg-[var(--editor-bg)]/90 shadow-sm rounded-xl p-1 gap-1 border border-[var(--border-color)]">
        
        {/* Templates */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('templates')}
            className={`p-1.5 rounded-lg transition-all ${activeMenu === 'templates' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Template"
          >
            <LayoutTemplate size={16} />
          </button>
          {activeMenu === 'templates' && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-[240px]">
              <TemplateSelector />
            </div>
          )}
        </div>

        {/* Section Layout */}
        <div className="relative group">
          <button
            onClick={() => toggleMenu('section-layout')}
            className={`p-1.5 rounded-lg transition-all ${activeMenu === 'section-layout' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Customize Layout"
          >
            <LayoutGrid size={16} />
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
            className={`p-1.5 rounded-lg transition-all ${activeMenu === 'colors' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Theme Color"
          >
            <Palette size={16} />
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
            className={`p-1.5 rounded-lg transition-all ${activeMenu === 'fonts' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Font Family"
          >
            <Type size={16} />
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
            className={`p-1.5 rounded-lg transition-all ${activeMenu === 'size' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Font Size"
          >
            <Heading size={16} />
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
            className={`p-1.5 rounded-lg transition-all ${activeMenu === 'layout' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            title="Change Skills Layout"
          >
            <List size={16} />
          </button>
          {activeMenu === 'layout' && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-3 bg-[var(--editor-bg)] rounded-xl shadow-xl border border-[var(--border-color)] w-[280px]">
              <SkillsLayoutSelector />
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
