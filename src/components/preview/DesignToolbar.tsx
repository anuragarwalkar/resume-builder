import { Palette, Type, LayoutTemplate } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setThemeColor, setFontFamily, setTemplate } from '../../store/resumeSlice';
import type { RootState } from '../../store';
import type { ResumeTemplate } from '../../types/resume';
import { useState } from 'react';

const THEME_COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#f43f5e', '#f59e0b', '#475569'];
const FONTS = ['Inter', 'Ubuntu', 'Georgia', 'Merriweather', 'Roboto', 'Lato', 'Playfair Display'];
const TEMPLATES: ResumeTemplate[] = ['modern', 'classic', 'minimal'];

export function DesignToolbar() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);
  const [activeMenu, setActiveMenu] = useState<'colors' | 'fonts' | 'templates' | null>(null);

  const toggleMenu = (menu: 'colors' | 'fonts' | 'templates') => {
    setActiveMenu(activeMenu === menu ? null : menu);
  };

  return (
    <div className="relative z-50">
      <div className="flex bg-white/90 shadow-sm rounded-xl p-1 gap-1 border border-slate-200">
        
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
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-2 bg-white rounded-xl shadow-xl border border-slate-100 min-w-[120px] flex flex-col gap-1">
              {TEMPLATES.map(t => (
                <button
                  key={t}
                  onClick={() => dispatch(setTemplate(t))}
                  className={`px-3 py-2 text-sm text-left rounded-lg capitalize transition-colors ${resume.template === t ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  {t}
                </button>
              ))}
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
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-3 bg-white rounded-xl shadow-xl border border-slate-100 w-[140px] grid grid-cols-4 gap-2">
              {THEME_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => dispatch(setThemeColor(c))}
                  className="w-5 h-5 rounded-full shadow-sm transition-transform hover:scale-110 flex items-center justify-center"
                  style={{ background: c, boxShadow: resume.themeColor === c ? `0 0 0 2px white, 0 0 0 4px ${c}` : '' }}
                />
              ))}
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
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-2 bg-white rounded-xl shadow-xl border border-slate-100 min-w-[140px] flex flex-col gap-1">
              {FONTS.map(f => (
                <button
                  key={f}
                  onClick={() => dispatch(setFontFamily(f))}
                  className={`px-3 py-2 text-sm text-left rounded-lg transition-colors ${resume.fontFamily === f ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                  style={{ fontFamily: f }}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
