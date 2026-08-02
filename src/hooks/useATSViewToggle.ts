import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setATSViewMode } from '../store/atsSlice';

export function useATSViewToggle() {
  const viewMode = useSelector((state: RootState) => state.ats.viewMode);
  const dispatch = useDispatch();

  const selectAnalysisView = useCallback(() => {
    dispatch(setATSViewMode('analysis'));
  }, [dispatch]);

  const selectATSView = useCallback(() => {
    dispatch(setATSViewMode('ats'));
  }, [dispatch]);

  return {
    viewMode,
    selectAnalysisView,
    selectATSView,
  };
}
