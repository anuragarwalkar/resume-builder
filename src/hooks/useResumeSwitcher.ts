import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResumeManager } from './useResumeManager';

export function useResumeSwitcher() {
  const { resumes, activeResumeId, createResume, renameResume, deleteResume, isCreating, isDuplicating } = useResumeManager();
  const isAnyActionInProgress = Boolean(isCreating || isDuplicating);
  
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setEditingId(null);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const toggleDropdown = () => setIsOpen(!isOpen);
  
  const navigate = useNavigate();
  
  const handleSwitch = (id: string) => {
    if (editingId) return; // Prevent switching while editing
    navigate(`/edit/${id}`);
    setIsOpen(false);
  };
  
  const handleCreate = async () => {
    if (isAnyActionInProgress) return;
    if (resumes.length >= 3) {
      alert("You can only have up to 3 resumes.");
      return;
    }
    const newId = await createResume("Untitled Resume");
    if (!newId) return;
    navigate(`/edit/${newId}`);
    setIsOpen(false);
  };
  
  const startRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(currentTitle);
  };
  
  const submitRename = () => {
    if (editingId && editTitle.trim()) {
      renameResume(editingId, editTitle.trim());
    }
    setEditingId(null);
  };
  
  const cancelRename = () => {
    setEditingId(null);
  };
  
  const handleRenameKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitRename();
    if (e.key === 'Escape') cancelRename();
  };
  
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteResume(id);
    // Don't close dropdown immediately so user can see it disappear
  };

  const activeResume = resumes.find(r => r.id === activeResumeId);

  return {
    isOpen,
    toggleDropdown,
    dropdownRef,
    resumes,
    activeResumeId,
    activeResume,
    editingId,
    editTitle,
    setEditTitle,
    handleSwitch,
    handleCreate,
    startRename,
    submitRename,
    cancelRename,
    handleRenameKeyDown,
    handleDelete,
    isCreating,
    isDuplicating,
    isAnyActionInProgress,
  };
}
