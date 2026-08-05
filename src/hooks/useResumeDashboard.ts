import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useResumeManager } from './useResumeManager';
import { setGuestResumeCreated } from '../store/resumeSlice';

export function useResumeDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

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
      console.error("Reload failed", e);
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying, isListFetching, refetchResumes]);

  const handleCreate = useCallback(async () => {
    if (isCreating || Boolean(isDuplicating)) return;
    if (!user) {
      dispatch(setGuestResumeCreated(true));
      navigate('/edit/default');
      return;
    }
    const newId = await createResume('New Resume');
    if (!newId) return;
    navigate(`/edit/${newId}`);
  }, [isCreating, isDuplicating, user, dispatch, navigate, createResume]);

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
