import { useState, useRef, useEffect, useCallback } from 'react';
import type React from 'react';

interface UseResumeCardMenuProps {
  resumeId: string;
  resumeTitle: string;
  disabled?: boolean;
  onRename: (id: string, title: string) => void;
  onDuplicate: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function useResumeCardMenu({
  resumeId,
  resumeTitle,
  disabled,
  onRename,
  onDuplicate,
  onDelete,
}: UseResumeCardMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) return;
      if (menuRef.current.contains(event.target as Node)) return;
      setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const toggleMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsOpen((prev) => !prev);
  }, [disabled]);

  const handleDuplicate = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      setIsOpen(false);
      onDuplicate(resumeId, resumeTitle);
    },
    [disabled, resumeId, resumeTitle, onDuplicate]
  );

  const handleRename = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      setIsOpen(false);
      onRename(resumeId, resumeTitle);
    },
    [disabled, resumeId, resumeTitle, onRename]
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      setIsOpen(false);
      onDelete(resumeId);
    },
    [disabled, resumeId, onDelete]
  );

  return {
    isOpen,
    menuRef,
    toggleMenu,
    handleRename,
    handleDuplicate,
    handleDelete,
  };
}
