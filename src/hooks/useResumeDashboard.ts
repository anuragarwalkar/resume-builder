import logger from '../utils/logger';
import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useResumeManager } from './useResumeManager';
import { setGuestResumeCreated } from '../store/resumeSlice';
import { toggleNewResumeModal } from '../store/aiSlice';
import type { RootState } from '../store';

export function useResumeDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const hasAIProviders = useSelector((state: RootState) => state.ai.providers.length > 0);

  const {
    resumes,
    createResume,
    duplicateResume,
    deleteResume,
    isListLoading,
    isListFetching,
    isListError,
    refetchResumes,
    isCreating,
    isDuplicating,
  } = useResumeManager();

  const [isRetrying, setIsRetrying] = useState(false);

  const handleReload = useCallback(async () => {
    if (isRetrying || isListFetching) return;
    setIsRetrying(true);
    const minWait = new Promise((resolve) => setTimeout(resolve, 800));
    try {
      await Promise.all([refetchResumes(), minWait]);
    } catch (e) {
      logger.error("Reload failed", e);
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying, isListFetching, refetchResumes]);

  const triggerAIModalIfNeeded = useCallback(() => {
    if (!hasAIProviders) return;
    dispatch(toggleNewResumeModal(true));
  }, [hasAIProviders, dispatch]);

  const handleCreate = useCallback(async () => {
    if (isCreating || Boolean(isDuplicating)) return;
    if (!user) {
      dispatch(setGuestResumeCreated(true));
      triggerAIModalIfNeeded();
      navigate('/edit/default');
      return;
    }
    const newId = await createResume('New Resume');
    if (!newId) return;
    triggerAIModalIfNeeded();
    navigate(`/edit/${newId}`);
  }, [isCreating, isDuplicating, user, dispatch, navigate, createResume, triggerAIModalIfNeeded]);

  const canCreate = Boolean(user ? resumes.length < 3 : resumes.length === 0);
  const isAnyActionInProgress = Boolean(isCreating || isDuplicating);
  const isReloading = Boolean(isListFetching || isRetrying);

  return {
    resumes,
    isListLoading,
    isListFetching,
    isListError,
    isReloading,
    refetchResumes,
    handleReload,
    duplicateResume,
    deleteResume,
    isCreating,
    isDuplicating,
    isAnyActionInProgress,
    canCreate,
    handleCreate,
  };
}
