import { useCallback } from 'react';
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

  return {
    resumes,
    isListLoading,
    isListFetching,
    isListError,
    refetchResumes,
    duplicateResume,
    deleteResume,
    isCreating,
    isDuplicating,
    isAnyActionInProgress,
    canCreate,
    handleCreate,
  };
}
