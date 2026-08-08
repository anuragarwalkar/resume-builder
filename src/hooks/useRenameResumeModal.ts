import logger from '../utils/logger';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import {
  closeRenameModal,
  setRenameValue,
  setRenamingResume,
  setRenameResumeError,
  updateResumeMeta,
} from '../store/resumeManagerSlice';
import { useRenameResumeMutation } from '../store/resumeApi';
import { useAuth } from '../context/AuthContext';

export function useRenameResumeModal() {
  const dispatch = useDispatch();
  const { user } = useAuth();

  const renameModal = useSelector((state: RootState) => state.resumeManager.renameModal);
  const resumes = useSelector((state: RootState) => state.resumeManager.resumes);

  const [renameResumeMutation] = useRenameResumeMutation();

  const handleClose = useCallback(() => {
    if (renameModal.isRenaming) return;
    dispatch(closeRenameModal());
  }, [renameModal.isRenaming, dispatch]);

  const handleChangeTitle = useCallback((title: string) => {
    dispatch(setRenameValue(title));
  }, [dispatch]);

  const handleConfirm = useCallback(async () => {
    if (!renameModal.resumeId || !user?.uid) return;

    const trimmedTitle = renameModal.newTitle.trim();
    if (!trimmedTitle) {
      dispatch(setRenameResumeError('Resume name cannot be empty.'));
      return;
    }

    if (trimmedTitle === renameModal.currentTitle.trim()) {
      dispatch(closeRenameModal());
      return;
    }

    dispatch(setRenamingResume(true));
    dispatch(setRenameResumeError(null));

    try {
      await renameResumeMutation({
        uid: user.uid,
        resumeId: renameModal.resumeId,
        title: trimmedTitle,
      }).unwrap();

      const meta = resumes.find((resume) => resume.id === renameModal.resumeId);
      if (meta) {
        dispatch(updateResumeMeta({ ...meta, title: trimmedTitle, updatedAt: Date.now() }));
      }

      dispatch(closeRenameModal());
    } catch (e) {
      logger.error('Failed to rename resume', e);
      dispatch(setRenameResumeError('Unable to rename resume right now. Please try again.'));
    } finally {
      dispatch(setRenamingResume(false));
    }
  }, [renameModal.resumeId, renameModal.newTitle, renameModal.currentTitle, user?.uid, dispatch, renameResumeMutation, resumes]);

  return {
    isOpen: renameModal.isOpen,
    isRenaming: renameModal.isRenaming,
    currentTitle: renameModal.currentTitle,
    newTitle: renameModal.newTitle,
    error: renameModal.error,
    handleClose,
    handleChangeTitle,
    handleConfirm,
  };
}
