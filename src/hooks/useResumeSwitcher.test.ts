import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useResumeSwitcher } from './useResumeSwitcher';
import { useResumeManager } from './useResumeManager';
import { useNavigate } from 'react-router-dom';

vi.mock('./useResumeManager', () => ({
  useResumeManager: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

describe('useResumeSwitcher', () => {
  it('returns initial state and toggles dropdown', () => {
    (useResumeManager as any).mockReturnValue({
      resumes: [],
      activeResumeId: '1',
      createResume: vi.fn(),
      renameResume: vi.fn(),
      deleteResume: vi.fn(),
      isCreating: false,
      isDuplicating: false,
    });
    
    (useNavigate as any).mockReturnValue(vi.fn());

    const { result } = renderHook(() => useResumeSwitcher());
    
    expect(result.current.isOpen).toBe(false);
    
    act(() => {
      result.current.toggleDropdown();
    });
    
    expect(result.current.isOpen).toBe(true);
  });

  it('handles navigation on switch', () => {
    const navigate = vi.fn();
    (useNavigate as any).mockReturnValue(navigate);
    (useResumeManager as any).mockReturnValue({
      resumes: [{ id: '2', title: 'Test' }],
      activeResumeId: '1',
      createResume: vi.fn(),
      renameResume: vi.fn(),
      deleteResume: vi.fn(),
      isCreating: false,
      isDuplicating: false,
    });

    const { result } = renderHook(() => useResumeSwitcher());
    
    act(() => {
      result.current.handleSwitch('2');
    });

    expect(navigate).toHaveBeenCalledWith('/edit/2');
    expect(result.current.isOpen).toBe(false);
  });

  it('handles rename flow', () => {
    const renameResume = vi.fn();
    (useResumeManager as any).mockReturnValue({
      resumes: [{ id: '1', title: 'Old Title' }],
      activeResumeId: '1',
      createResume: vi.fn(),
      renameResume,
      deleteResume: vi.fn(),
      isCreating: false,
      isDuplicating: false,
    });

    const { result } = renderHook(() => useResumeSwitcher());

    act(() => {
      result.current.startRename('1', 'Old Title', { stopPropagation: vi.fn() } as any);
    });

    expect(result.current.editingId).toBe('1');
    expect(result.current.editTitle).toBe('Old Title');

    act(() => {
      result.current.setEditTitle('New Title');
    });

    act(() => {
      result.current.submitRename();
    });

    expect(renameResume).toHaveBeenCalledWith('1', 'New Title');
    expect(result.current.editingId).toBe(null);
  });
});
