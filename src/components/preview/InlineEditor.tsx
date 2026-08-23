import React, { useState, useEffect, useRef } from 'react';
import type { ElementType } from 'react';
import { RichTextEditor } from '../shared/FormControls';
import { useResolvedResumeText } from '../../context/ResumeVariablesContext';

interface Props {
  value: string;
  onChange: (value: string) => void;
  as?: ElementType;
  rich?: boolean;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  isEditable?: boolean;
}

const formatDisplayValue = (text: string) => {
  if (!text) return text;
  // Replace hyphens between alphanumeric characters with a non-breaking hyphen (U+2011)
  // while ignoring anything inside HTML tags.
  return text.replace(/(<[^>]*>)|(?<=[a-zA-Z0-9])-(?=[a-zA-Z0-9])/g, (_match, tag) => {
    if (tag) return tag;
    return '\u2011';
  });
};

export function InlineEditor({
  value,
  onChange,
  as: Tag = 'span',
  rich = false,
  className = '',
  style,
  placeholder,
  isEditable = false,
}: Props) {
  const resolvedValue = useResolvedResumeText(value, rich);
  const [isEditing, setIsEditing] = useState(false);
  const elementRef = useRef<HTMLElement>(null);
  
  // Track local value while editing to prevent cursor jumping
  const [localValue, setLocalValue] = useState(value);

  // Sync with external value when not editing
  useEffect(() => {
    if (!isEditing) {
      setLocalValue(value);
    }
  }, [value, isEditing]);

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    setIsEditing(false);
    // Use innerHTML for rich text or if there are any child nodes to preserve breaks
    const newValue = rich ? e.currentTarget.innerHTML : e.currentTarget.innerText;
    // When reading from innerHTML/innerText, non-breaking hyphens might be present.
    // Replace them back to standard hyphens before saving.
    const normalizedValue = newValue.replace(/\u2011/g, '-');
    if (normalizedValue !== value) {
      onChange(normalizedValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!rich && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const richEditorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing && rich) {
      const handleClickOutside = (e: MouseEvent) => {
        if (richEditorRef.current && !richEditorRef.current.contains(e.target as Node)) {
          setIsEditing(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isEditing, rich]);

  if (!isEditable) {
    if (rich) {
      return (
        <Tag
          className={className}
          style={style}
          dangerouslySetInnerHTML={{ __html: formatDisplayValue(resolvedValue || placeholder || '') }}
        />
      );
    }
    return (
      <Tag className={className} style={style}>
        {formatDisplayValue(resolvedValue || placeholder || '')}
      </Tag>
    );
  }

  const baseClassName = `${className} transition-all duration-200 outline-none rounded-[3px] border border-transparent empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400 empty:before:pointer-events-none`;
  const editableClassName = `${baseClassName} hover:bg-black/5 focus:bg-white focus:!text-gray-900 focus:border-indigo-400 focus:shadow-sm focus:ring-2 focus:ring-indigo-100 cursor-text`;

  if (rich && isEditable) {
    if (isEditing) {
      return (
        <div 
          ref={richEditorRef}
          className="relative z-10 w-full animate-in fade-in duration-200 my-2 shadow-2xl rounded-lg overflow-hidden border border-indigo-200"
          style={{ 
            '--input-bg': '#ffffff', 
            '--text-primary': '#1e293b', 
            '--border-color': '#e2e8f0', 
            '--text-muted': '#94a3b8' 
          } as React.CSSProperties}
        >
          <RichTextEditor
            value={localValue}
            onChange={(val) => {
              setLocalValue(val);
              onChange(val);
            }}
            className="[&_.ql-editor]:min-h-[150px] [&_.ql-editor]:!text-sm"
          />
        </div>
      );
    }

    return (
      <Tag
        className={editableClassName}
        style={style}
        onClick={() => setIsEditing(true)}
        dangerouslySetInnerHTML={{ __html: formatDisplayValue(resolvedValue || placeholder || '') }}
      />
    );
  }

  return (
    <Tag
      ref={elementRef as any}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      className={editableClassName}
      style={style}
      onFocus={() => setIsEditing(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      dangerouslySetInnerHTML={{ __html: isEditing ? localValue : formatDisplayValue(resolvedValue || placeholder || '') }}
    />
  );
}
