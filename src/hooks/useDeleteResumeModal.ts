import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { closeDeleteModal } from '../store/resumeManagerSlice';
import { useDeleteResume } from './useDeleteResume';

export function useDeleteResumeModal() {
  const dispatch = useDispatch();
  const deleteModal = useSelector((state: RootState) => state.resumeManager.deleteModal);
  const { executeDeleteResume } = useDeleteResume();

  const handleConfirm = useCallback(async () => {
    if (!deleteModal.resumeId) return;
    await executeDeleteResume(deleteModal.resumeId);
  }, [deleteModal.resumeId, executeDeleteResume]);

  const handleClose = useCallback(() => {
    if (deleteModal.isDeleting) return;
    dispatch(closeDeleteModal());
  }, [deleteModal.isDeleting, dispatch]);

  return {
    isOpen: deleteModal.isOpen,
    resumeTitle: deleteModal.resumeTitle,
    isDeleting: deleteModal.isDeleting,
    error: deleteModal.error,
    handleConfirm,
    handleClose,
  };
}
