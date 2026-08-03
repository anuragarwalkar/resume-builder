import { useState, useRef, useEffect, useCallback } from 'react';
import type React from 'react';

interface UseResumeCardMenuProps {
  resumeId: string;
  resumeTitle: string;
  onDuplicate: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function useResumeCardMenu({
  resumeId,
  resumeTitle,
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
    setIsOpen((prev) => !prev);
  }, []);

  const handleDuplicate = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
      onDuplicate(resumeId, resumeTitle);
    },
    [resumeId, resumeTitle, onDuplicate]
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
      onDelete(resumeId);
    },
    [resumeId, onDelete]
  );

  return {
    isOpen,
    menuRef,
    toggleMenu,
    handleDuplicate,
    handleDelete,
  };
}
