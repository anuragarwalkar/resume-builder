import { describe, it, expect } from 'vitest';
import reducer, {
  setCreatingResume,
  setDuplicatingResumeId,
  openDeleteModal,
  closeDeleteModal,
  setDeletingResume,
  setDeleteResumeError,
} from '../resumeManagerSlice';
import type { ResumeManagerState } from '../../types/resumeManager';

describe('resumeManagerSlice', () => {
  const initialState: ResumeManagerState = {
    resumes: [],
    activeResumeId: null,
    isLoading: false,
    isCreating: false,
    isDuplicating: null,
    deleteModal: {
      isOpen: false,
      resumeId: null,
      resumeTitle: '',
      isDeleting: false,
      error: null,
    },
  };

  it('should handle setCreatingResume', () => {
    const nextState = reducer(initialState, setCreatingResume(true));
    expect(nextState.isCreating).toBe(true);
  });

  it('should handle setDuplicatingResumeId', () => {
    const nextState = reducer(initialState, setDuplicatingResumeId('resume-123'));
    expect(nextState.isDuplicating).toBe('resume-123');
  });

  it('should handle openDeleteModal and closeDeleteModal', () => {
    const openedState = reducer(
      initialState,
      openDeleteModal({ resumeId: 'res-1', resumeTitle: 'My Software Resume' })
    );
    expect(openedState.deleteModal.isOpen).toBe(true);
    expect(openedState.deleteModal.resumeId).toBe('res-1');
    expect(openedState.deleteModal.resumeTitle).toBe('My Software Resume');
    expect(openedState.deleteModal.isDeleting).toBe(false);

    const closedState = reducer(openedState, closeDeleteModal());
    expect(closedState.deleteModal.isOpen).toBe(false);
    expect(closedState.deleteModal.resumeId).toBeNull();
  });

  it('should handle setDeletingResume and setDeleteResumeError', () => {
    let state = reducer(initialState, setDeletingResume(true));
    expect(state.deleteModal.isDeleting).toBe(true);

    state = reducer(state, setDeleteResumeError('Failed to delete resume from server'));
    expect(state.deleteModal.error).toBe('Failed to delete resume from server');
  });
});
