import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setSaveError, setSaveStatus } from '../store/resumeSlice';

export function useSaveErrorBanner() {
  const saveStatus = useSelector((state: RootState) => state.resume.saveStatus);
  const saveError = useSelector((state: RootState) => state.resume.saveError);
  const dispatch = useDispatch();

  const handleDismiss = useCallback(() => {
    dispatch(setSaveError(null));
    if (saveStatus === 'error') {
      dispatch(setSaveStatus('idle'));
    }
  }, [dispatch, saveStatus]);

  return {
    saveStatus,
    saveError,
    handleDismiss,
  };
}
