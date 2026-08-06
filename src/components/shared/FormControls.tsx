import logger from '../../utils/logger';
import React, { useState, Suspense, lazy } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
const ReactQuill = lazy(() => import('react-quill-new'));
import 'react-quill-new/dist/quill.snow.css';
import { Sparkles, Loader2 } from 'lucide-react';
import { useAISettings } from '../../hooks/useAISettings';

interface RichTextEditorProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ label, value, onChange, placeholder, className = '' }: RichTextEditorProps) {
  const { activeProvider, openSettings } = useAISettings();
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [slashMenu, setSlashMenu] = useState<{ top: number; left: number; index: number } | null>(null);
  const quillRef = React.useRef<any>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  
  const rawId = React.useId();
  const toolbarId = `toolbar-${rawId.replace(/:/g, '')}`;

  const handleEnhance = async () => {
    if (!activeProvider) {
      openSettings('ai');
      return;
    }
    
    const strippedText = value.replace(/<[^>]*>?/gm, '').trim();
    if (!strippedText) {
      return;
    }

    setIsEnhancing(true);
    setSlashMenu(null);
    try {
      const { streamModel } = await import('../../services/langchainService');
      const prompt = `You are an expert resume writer. Enhance the following text to sound more professional and impactful for a resume. Fix grammar, improve vocabulary, and structure it well. Output ONLY the enhanced HTML text suitable for a rich text editor. Do not use markdown wrappers like \`\`\`html or \`\`\`, just output raw HTML tags (e.g. <ul>, <li>, <strong>, <em>, <p>). Here is the original text: ${value}`;
      
      let currentText = '';
      const stream = await streamModel(activeProvider, prompt);
      for await (const chunk of stream) {
        currentText += chunk;
        
        // Try to clean markdown wrappers dynamically if they appear
        let cleanText = currentText.replace(/^```html\n?/i, '').replace(/^```\n?/i, '');
        onChange(cleanText);
      }
      
      // Final clean up markdown wrappers if the model includes them at the end
      let finalEnhanced = currentText.replace(/^```html\n?/i, '').replace(/^```\n?/i, '').replace(/\n?```$/i, '').trim();
      
      if (finalEnhanced) {
        onChange(finalEnhanced);
      }
    } catch (err) {
      logger.error("AI enhancement failed:", err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
      e.preventDefault();
      handleEnhance();
    }
  };

  const handleChange = (content: string, _delta: any, source: string, editor: any) => {
    onChange(content);
    // Hide menu if user types something else while it's open
    if (slashMenu && source === 'user') {
      const selection = editor.getSelection();
      if (selection) {
        const text = editor.getText(selection.index - 1, 1);
        if (text !== '/') {
          setSlashMenu(null);
        }
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setSlashMenu(null);
      return;
    }
    
    if (e.key === '/') {
      const editor = quillRef.current?.getEditor();
      if (editor) {
        const selection = editor.getSelection();
        if (selection && selection.index > 0) {
          const text = editor.getText(selection.index - 1, 1);
          if (text === '/') {
            const bounds = editor.getBounds(selection.index);
            if (bounds) {
              setSlashMenu({ top: bounds.top + bounds.height + 42, left: bounds.left, index: selection.index });
            }
          }
        }
      }
    } else if (e.key === 'Backspace' && slashMenu) {
      setSlashMenu(null);
    }
  };

  const executeSlashCommand = () => {
    if (slashMenu && quillRef.current) {
      const editor = quillRef.current.getEditor();
      editor.deleteText(slashMenu.index - 1, 1);
      setSlashMenu(null);
      handleEnhance();
    }
  };

  React.useEffect(() => {
    if (!containerRef.current) return;
    
    // Fix Lighthouse "Links are not crawlable" warning for Quill's dynamic tooltip
    const fixQuillLinks = () => {
      const tooltips = containerRef.current?.querySelectorAll('.ql-tooltip');
      tooltips?.forEach(tooltip => {
        const actionLinks = tooltip.querySelectorAll('a.ql-action:not([href]), a.ql-remove:not([href])');
        actionLinks.forEach(link => {
          link.setAttribute('href', 'javascript:void(0)');
        });
      });
    };

    // Observe changes inside the editor container for when the tooltip appears/updates
    const observer = new MutationObserver(fixQuillLinks);
    observer.observe(containerRef.current, { childList: true, subtree: true, attributes: true });

    // Initial fix after lazy component loads
    const timeoutId = setTimeout(fixQuillLinks, 1000);
    
    return () => {
      observer.disconnect();
      clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div className={`flex flex-col gap-1 ${className}`} onKeyDown={handleKeyDown} onKeyUp={handleKeyUp}>
      {label && (
        <div className="flex justify-between items-center">
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">
            {label}
          </label>
          <span className="text-[10px] text-slate-500 opacity-60">Cmd+J to Enhance</span>
        </div>
      )}
      <div 
        ref={containerRef}
        className="relative bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg overflow-hidden [&_.ql-toolbar]:border-none [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-[var(--border-color)] [&_.ql-container]:border-none [&_.ql-editor]:text-sm [&_.ql-editor]:text-[var(--text-primary)] [&_.ql-editor.ql-blank::before]:text-[var(--text-muted)] [&_.ql-editor]:min-h-[120px] md:[&_.ql-editor]:min-h-[100px] [&_.ql-editor]:pb-10 [&_.ql-toolbar_button]:min-w-[40px] [&_.ql-toolbar_button]:min-h-[40px] md:[&_.ql-toolbar_button]:min-w-[28px] md:[&_.ql-toolbar_button]:min-h-[28px]"
      >
        <div id={toolbarId}>
          <span className="ql-formats">
            <button type="button" className="ql-bold"></button>
            <button type="button" className="ql-italic"></button>
            <button type="button" className="ql-underline"></button>
          </span>
          <span className="ql-formats">
            <button type="button" className="ql-list" value="ordered"></button>
            <button type="button" className="ql-list" value="bullet"></button>
          </span>
          <span className="ql-formats">
            <button type="button" className="ql-clean"></button>
          </span>
          <span className="ql-formats">
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); handleEnhance(); }}
              disabled={isEnhancing}
              style={{ width: 'auto', padding: '0 8px', display: 'flex', alignItems: 'center', gap: '6px', color: '#6366f1', cursor: 'pointer', transition: 'opacity 0.2s' }}
              className="hover:opacity-80 disabled:opacity-50"
              title="Enhance with AI (Cmd+J)"
            >
              {isEnhancing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '0.3px' }}>AI Enhance</span>
            </button>
          </span>
        </div>
        <Suspense fallback={<div className="p-4 text-sm text-[var(--text-muted)] animate-pulse">Loading editor...</div>}>
          <ReactQuill 
            ref={quillRef as any}
            theme="snow" 
            value={value} 
            onChange={handleChange} 
            placeholder={placeholder || 'Type / for AI commands...'}
            modules={{
              toolbar: `#${toolbarId}`
            }}
          />
        </Suspense>
        
        {/* Floating Action Button (FAB) */}
        <button
          type="button"
          onClick={handleEnhance}
          disabled={isEnhancing}
          title="Enhance text with AI (Cmd+J)"
          className="absolute bottom-3 right-3 bg-[var(--panel-bg)] border border-[var(--border-color)] text-indigo-400 p-2 rounded shadow-md hover:bg-indigo-500/10 hover:text-indigo-300 hover:shadow-lg transition-all z-10 disabled:opacity-50"
        >
          {isEnhancing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        </button>

        {/* Slash Command Menu */}
        {slashMenu && (
          <div 
            className="absolute z-20 bg-[var(--panel-bg)] border border-[var(--border-color)] shadow-xl rounded-md flex flex-col py-1 min-w-[180px] animate-in fade-in zoom-in-95 duration-100"
            style={{ top: slashMenu.top, left: slashMenu.left }}
          >
            <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-slate-500 tracking-wider border-b border-[var(--border-color)] mb-1">
              AI Actions
            </div>
            <button
              type="button"
              className="flex items-center gap-2 px-3 py-2 hover:bg-indigo-500/10 text-sm text-[var(--text-primary)] text-left transition-colors"
              onClick={executeSlashCommand}
            >
              <Sparkles size={14} className="text-indigo-400" />
              Enhance with AI
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface MonthPickerProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export function MonthPicker({ label, value, onChange, className = '', disabled }: MonthPickerProps) {
  let selectedDate = null;
  if (value) {
    const parts = value.split('-');
    if (parts.length >= 2) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
      if (!isNaN(d.getTime())) {
        selectedDate = d;
      }
    }
  }

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          {label}
        </label>
      )}
      <DatePicker
        selected={selectedDate}
        value={!selectedDate && value ? value : undefined}
        onChange={(date: Date | null) => {
          if (!date) {
            onChange('');
          } else {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            onChange(`${y}-${m}`);
          }
        }}
        onChangeRaw={(e: any) => {
           if (e?.target?.value !== undefined) {
             onChange(e.target.value);
           }
        }}
        dateFormat="MM/yyyy"
        showMonthYearPicker
        showFullMonthYearPicker
        placeholderText="Select month"
        disabled={disabled}
        className={`w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-3 md:py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all cursor-pointer ${className}`}
      />
    </div>
  );
}
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          {label}
        </label>
      )}
      <input
        aria-label={props['aria-label'] || label}
        {...props}
        className={`w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-3 md:py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all ${className}`}
      />
    </div>
  );
}

interface CommaInputProps extends Omit<InputProps, 'value' | 'onChange'> {
  value: string[];
  onChange: (val: string[]) => void;
}

export function CommaInput({ value, onChange, label, className = '', ...props }: CommaInputProps) {
  const [localVal, setLocalVal] = React.useState(() => value.join(', '));

  React.useEffect(() => {
    const currentParsed = localVal.split(',').map(t => t.trim()).filter(Boolean).join(',');
    const newParsed = value.map(t => t.trim()).filter(Boolean).join(',');
    if (currentParsed !== newParsed) {
      setLocalVal(value.join(', '));
    }
  }, [value, localVal]);

  return (
    <Input
      {...props}
      label={label}
      value={localVal}
      onChange={(e) => {
        setLocalVal(e.target.value);
        onChange(e.target.value.split(',').map(t => t.trim()).filter(Boolean));
      }}
      className={className}
    />
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function Textarea({ label, className = '', ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          {label}
        </label>
      )}
      <textarea
        aria-label={props['aria-label'] || label}
        {...props}
        className={`w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-3 md:py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all resize-none ${className}`}
      />
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

const variantStyles: Record<string, string> = {
  primary:
    'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 border border-indigo-500/30',
  ghost: 'bg-transparent hover:bg-[var(--hover-overlay)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent',
  danger: 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30',
  outline:
    'bg-transparent hover:bg-[var(--hover-overlay)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)] hover:border-indigo-500/50',
};

const sizeStyles: Record<string, string> = {
  sm: 'px-3 py-2 text-xs md:py-1.5',
  md: 'px-4 py-3 text-sm md:py-2',
  lg: 'px-6 py-4 text-base md:py-3',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-2 rounded-lg font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  );
}

export function Divider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 my-2">
      <div className="flex-1 h-px bg-[#2d2d3d]" />
      {label && <span className="text-xs text-slate-600 whitespace-nowrap">{label}</span>}
      <div className="flex-1 h-px bg-[#2d2d3d]" />
    </div>
  );
}
