import { useResume } from '../../context/ResumeContext';
import { Button } from '../shared/FormControls';

const THEME_COLORS = [
  { label: 'Indigo', value: '#6366f1' },
  { label: 'Violet', value: '#8b5cf6' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Cyan', value: '#06b6d4' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Rose', value: '#f43f5e' },
  { label: 'Amber', value: '#f59e0b' },
  { label: 'Slate', value: '#475569' },
];

const FONTS = ['Inter', 'Georgia', 'Merriweather', 'Roboto', 'Lato', 'Playfair Display'];

export function DesignEditor() {
  const { resume, dispatch } = useResume();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Accent Color
        </label>
        <div className="grid grid-cols-4 gap-2">
          {THEME_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => dispatch({ type: 'SET_THEME_COLOR', payload: c.value })}
              className="flex flex-col items-center gap-1.5 p-2 rounded-lg border transition-all"
              style={{
                borderColor: resume.themeColor === c.value ? c.value : 'var(--border-color)',
                background: resume.themeColor === c.value ? `${c.value}18` : 'transparent',
              }}
            >
              <div
                className="w-6 h-6 rounded-full shadow-lg"
                style={{ background: c.value, boxShadow: `0 0 8px ${c.value}60` }}
              />
              <span className="text-xs text-slate-400">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Font Family
        </label>
        <div className="grid grid-cols-2 gap-2">
          {FONTS.map((font) => (
            <button
              key={font}
              onClick={() => dispatch({ type: 'SET_FONT_FAMILY', payload: font })}
              className="px-3 py-2.5 rounded-lg border text-sm transition-all"
              style={{
                fontFamily: font,
                borderColor: resume.fontFamily === font ? resume.themeColor : 'var(--border-color)',
                background: resume.fontFamily === font ? `${resume.themeColor}18` : 'transparent',
                color: resume.fontFamily === font ? '#f1f5f9' : '#94a3b8',
              }}
            >
              {font}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-[var(--border-color)]">
        <Button
          variant="danger"
          size="sm"
          className="w-full justify-center"
          onClick={() => dispatch({ type: 'RESET' })}
        >
          Reset to Default
        </Button>
      </div>
    </div>
  );
}
