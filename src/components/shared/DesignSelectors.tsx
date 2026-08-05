import { useDispatch, useSelector } from 'react-redux';
import { setThemeColor, setFontFamily, setFontSize, setSkillsDisplayStyle, setShowQrCode } from '../../store/resumeSlice';
import type { RootState } from '../../store';
import { THEME_COLORS, FONTS } from '../../data/designOptions';
import { trackThemeChange, trackFontChange } from '../../services/analyticsService';
import { useTemplateSelector } from '../../hooks/useTemplateSelector';
import { ModernTemplate } from '../preview/templates/ModernTemplate';
import { ClassicTemplate } from '../preview/templates/ClassicTemplate';
import { MinimalTemplate } from '../preview/templates/MinimalTemplate';
import { ExecutiveTemplate } from '../preview/templates/ExecutiveTemplate';
import { CompactTemplate } from '../preview/templates/CompactTemplate';
import { ProfessionalTemplate } from '../preview/templates/ProfessionalTemplate';
import { CreativeTemplate } from '../preview/templates/CreativeTemplate';
import { AtsPureTemplate } from '../preview/templates/AtsPureTemplate';

function TemplatePreviewRenderer({ template, data }: { template: string; data: any }) {
  switch (template) {
    case 'modern':
      return <ModernTemplate resume={data} isEditable={false} />;
    case 'classic':
      return <ClassicTemplate resume={data} isEditable={false} />;
    case 'minimal':
      return <MinimalTemplate resume={data} isEditable={false} />;
    case 'executive':
      return <ExecutiveTemplate resume={data} isEditable={false} />;
    case 'compact':
      return <CompactTemplate resume={data} isEditable={false} />;
    case 'professional':
      return <ProfessionalTemplate resume={data} isEditable={false} />;
    case 'creative':
      return <CreativeTemplate resume={data} isEditable={false} />;
    case 'ats-pure':
      return <AtsPureTemplate resume={data} isEditable={false} />;
    default:
      return null;
  }
}
interface TemplateSelectorProps {
  onSelect?: () => void;
  layout?: 'horizontal' | 'grid';
}

export function TemplateSelector({ onSelect, layout = 'horizontal' }: TemplateSelectorProps) {
  const { resume, templates, selectTemplate, getPreviewData } = useTemplateSelector();

  const containerClass = layout === 'grid'
    ? 'flex gap-4 p-2 overflow-x-auto w-full hide-scrollbar md:grid md:grid-cols-[repeat(2,200px)] lg:grid-cols-[repeat(3,200px)] md:gap-x-4 md:gap-y-6 md:p-0 md:overflow-visible md:w-auto md:justify-center'
    : 'flex gap-4 p-2 overflow-x-auto w-full hide-scrollbar';

  return (
    <div className={containerClass}>
      {templates.map((t) => {
        const previewData = getPreviewData(t.id);
        const isActive = resume.template === t.id;
        
        return (
          <button
            key={t.id}
            onClick={() => {
              selectTemplate(t.id);
              if (onSelect) onSelect();
            }}
            className="flex flex-col flex-1 shrink-0 gap-3 group text-left transition-all cursor-pointer"
          >
            {/* Live Preview Card */}
            <div 
              className="w-[200px] h-[260px] rounded-lg border-2 overflow-hidden bg-white relative transition-all"
              style={{
                borderColor: isActive ? resume.themeColor : 'var(--border-color)',
                boxShadow: isActive ? `0 0 0 2px ${resume.themeColor}33, 0 8px 24px -8px rgba(0,0,0,0.4)` : '0 4px 12px -4px rgba(0,0,0,0.2)',
                transform: isActive ? 'scale(1.02)' : 'scale(1)',
              }}
            >
              {/* Scaled A4 Container */}
              <div 
                className="absolute top-0 left-0 w-[794px] h-[1123px] bg-white origin-top-left pointer-events-none"
                style={{
                  transform: 'scale(0.252)', // 200 / 794
                }}
              >
                {/* 
                  Applying CSS to ensure the preview fonts scale identically to ResumePreview 
                */}
                <style>{`
                  .preview-container-${t.id} {
                    --scale: 1; /* Keep scale 1 since we are scaling the wrapper */
                  }
                `}</style>
                <div className={`w-full h-full text-gray-800 preview-container-${t.id}`}>
                   <TemplatePreviewRenderer template={t.id} data={previewData} />
                </div>
              </div>
              
              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Label and Indicator */}
            <div className="flex items-center gap-2 px-1">
              <div
                className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors"
                style={{ background: isActive ? resume.themeColor : '#4b5563' }}
              />
              <div>
                <div
                  className="text-sm font-semibold capitalize"
                  style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                >
                  {t.label}
                </div>
                {t.description && (
                  <div className={`text-[11px] text-slate-500 ${layout === 'grid' ? 'line-clamp-2' : 'line-clamp-1'}`}>{t.description}</div>
                )}
              </div>
            </div>
          </button>
        );
      })}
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

export function ShowQrCodeSelector() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);

  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all"
        style={{
          borderColor: resume.showQrCode ? resume.themeColor : 'var(--border-color)',
          background: resume.showQrCode ? `${resume.themeColor}18` : 'transparent',
        }}
        onClick={() => dispatch(setShowQrCode(!resume.showQrCode))}
      >
        <span className="text-sm font-medium" style={{ color: resume.showQrCode ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
          "Time Machine" QR Code in PDF
        </span>
        <div
          className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors ${resume.showQrCode ? 'bg-indigo-600' : 'bg-slate-700'}`}
        >
          <div
            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
              resume.showQrCode ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </div>
      </div>
      {!resume.publicLink && resume.showQrCode && (
        <p className="text-xs text-amber-500 mt-1">
          Note: You must generate a Public Link for this resume before the QR code will appear on the PDF.
        </p>
      )}
    </div>
  );
}
