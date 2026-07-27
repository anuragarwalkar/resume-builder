import { useDispatch, useSelector } from 'react-redux';
import { setThemeColor, setFontFamily, setFontSize, setSkillsDisplayStyle, setTemplate } from '../../store/resumeSlice';
import type { RootState } from '../../store';
import { THEME_COLORS, FONTS, TEMPLATES } from '../../data/designOptions';
import { trackThemeChange, trackFontChange } from '../../services/analyticsService';

export function TemplateSelector() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);

  return (
    <div className="flex flex-col gap-2">
      {TEMPLATES.map((t) => (
        <button
          key={t.id}
          onClick={() => dispatch(setTemplate(t.id))}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all"
          style={{
            borderColor: resume.template === t.id ? resume.themeColor : 'var(--border-color)',
            background: resume.template === t.id ? `${resume.themeColor}18` : 'transparent',
          }}
        >
          <div
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: resume.template === t.id ? resume.themeColor : '#4b5563' }}
          />
          <div>
            <div
              className="text-sm font-medium capitalize"
              style={{ color: resume.template === t.id ? 'var(--text-primary)' : 'var(--text-secondary)' }}
            >
              {t.label}
            </div>
            {t.description && (
              <div className="text-xs text-slate-500">{t.description}</div>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}

export function AccentColorSelector() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);

  return (
    <div className="grid grid-cols-4 gap-2">
      {THEME_COLORS.map((c) => {
        const colorValue = typeof c === 'string' ? c : c.value;
        const colorLabel = typeof c === 'string' ? c : c.label;
        return (
          <button
            key={colorValue}
            onClick={() => {
              dispatch(setThemeColor(colorValue));
              trackThemeChange(colorValue);
            }}
            className="flex flex-col items-center gap-1.5 p-2 rounded-lg border transition-all"
            style={{
              borderColor: resume.themeColor === colorValue ? colorValue : 'var(--border-color)',
              background: resume.themeColor === colorValue ? `${colorValue}18` : 'transparent',
            }}
          >
            <div
              className="w-6 h-6 rounded-full shadow-lg"
              style={{ background: colorValue, boxShadow: `0 0 8px ${colorValue}60` }}
            />
            <span className="text-xs text-slate-400 capitalize">{colorLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

export function FontFamilySelector() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);

  return (
    <div className="grid grid-cols-2 gap-2">
      {FONTS.map((font) => (
        <button
          key={font}
          onClick={() => {
            dispatch(setFontFamily(font));
            trackFontChange(font);
          }}
          className="px-3 py-2.5 rounded-lg border text-sm transition-all"
          style={{
            fontFamily: font,
            borderColor: resume.fontFamily === font ? resume.themeColor : 'var(--border-color)',
            background: resume.fontFamily === font ? `${resume.themeColor}18` : 'transparent',
            color: resume.fontFamily === font ? 'var(--text-primary)' : 'var(--text-secondary)',
          }}
        >
          {font}
        </button>
      ))}
    </div>
  );
}

export function FontSizeSelector() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);

  return (
    <div className="grid grid-cols-3 gap-2">
      {(['small', 'medium', 'large'] as const).map((size) => (
        <button
          key={size}
          onClick={() => dispatch(setFontSize(size))}
          className="px-3 py-2.5 rounded-lg border text-sm transition-all capitalize"
          style={{
            borderColor: resume.fontSize === size ? resume.themeColor : 'var(--border-color)',
            background: resume.fontSize === size ? `${resume.themeColor}18` : 'transparent',
            color: resume.fontSize === size ? 'var(--text-primary)' : 'var(--text-secondary)',
          }}
        >
          {size}
        </button>
      ))}
    </div>
  );
}

export function SkillsLayoutSelector() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);

  return (
    <div className="grid grid-cols-3 gap-2">
      {[
        { id: 'dots', label: 'Dots' },
        { id: 'comma', label: 'List' },
        { id: 'pills', label: 'Pills' },
      ].map((style) => (
        <button
          key={style.id}
          onClick={() => dispatch(setSkillsDisplayStyle(style.id as any))}
          className="px-3 py-2.5 rounded-lg border text-sm transition-all"
          style={{
            borderColor: resume.skillsDisplayStyle === style.id ? resume.themeColor : 'var(--border-color)',
            background: resume.skillsDisplayStyle === style.id ? `${resume.themeColor}18` : 'transparent',
            color: resume.skillsDisplayStyle === style.id ? 'var(--text-primary)' : 'var(--text-secondary)',
          }}
        >
          {style.label}
        </button>
      ))}
    </div>
  );
}
