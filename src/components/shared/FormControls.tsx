import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

interface RichTextEditorProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ label, value, onChange, placeholder, className = '' }: RichTextEditorProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg overflow-hidden [&_.ql-toolbar]:border-none [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-[var(--border-color)] [&_.ql-container]:border-none [&_.ql-editor]:text-sm [&_.ql-editor]:text-[var(--text-primary)] [&_.ql-editor.ql-blank::before]:text-[var(--text-muted)] [&_.ql-editor]:min-h-[100px]">
        <ReactQuill 
          theme="snow" 
          value={value} 
          onChange={onChange} 
          placeholder={placeholder}
          modules={{
            toolbar: [
              ['bold', 'italic', 'underline'],
              [{ 'list': 'ordered'}, { 'list': 'bullet' }],
              ['clean']
            ]
          }}
        />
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
        className={`w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all cursor-pointer ${className}`}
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
        {...props}
        className={`w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all ${className}`}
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
        {...props}
        className={`w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all resize-none ${className}`}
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
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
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
