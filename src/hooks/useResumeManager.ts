import logger from '../utils/logger';
import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import {
  useListResumesQuery,
  useCreateResumeMutation,
  useDuplicateResumeMutation,
  useRenameResumeMutation,
  resumeApi,
} from '../store/resumeApi';
import {
  setResumes,
  setActiveResumeId,
  setCreatingResume,
  setDuplicatingResumeId,
  addResumeMeta,
  updateResumeMeta,
} from '../store/resumeManagerSlice';
import {
  loadResumeData,
  setDataLoading,
  setSaveStatus,
  setHasUnsyncedChanges
} from '../store/resumeSlice';
import type { RootState } from '../store';
import { defaultResume } from '../data/defaultResume';
import { useDeleteResume } from './useDeleteResume';

export function useResumeManager() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const uid = user?.uid;

  const resumes = useSelector((state: RootState) => state.resumeManager.resumes);
  const activeResumeId = useSelector((state: RootState) => state.resumeManager.activeResumeId);
  const isCreating = useSelector((state: RootState) => state.resumeManager.isCreating);
  const isDuplicating = useSelector((state: RootState) => state.resumeManager.isDuplicating);
  const currentResumeData = useSelector((state: RootState) => state.resume.data);

  const { data: fetchedResumes, refetch: refetchResumes, isLoading: isListLoading, isFetching: isListFetching, isError: isListError } = useListResumesQuery(uid as string, {
    skip: !uid,
  });

  useEffect(() => {
    if (fetchedResumes) {
      dispatch(setResumes(fetchedResumes));
    }
  }, [fetchedResumes, dispatch]);

  const isGuestResumeCreated = useSelector((state: RootState) => state.resume.isGuestResumeCreated);

  // Check if guest has initiated a resume
  const hasGuestEdits = !uid && isGuestResumeCreated;

  const displayResumes = uid ? resumes : (hasGuestEdits ? [{
    id: 'default',
    title: currentResumeData.personal.name ? `${currentResumeData.personal.name}'s Resume` : 'Local Resume',
    createdAt: Date.now(),
    updatedAt: Date.now()
  }] : []);

  const [createResumeMutation] = useCreateResumeMutation();
  const [duplicateResumeMutation] = useDuplicateResumeMutation();
  const [renameResumeMutation] = useRenameResumeMutation();
  const { requestDeleteResume: deleteResume, executeDeleteResume } = useDeleteResume();
  
  // Directly access save from API to avoid circular hooks
  const [saveResumeMutation] = resumeApi.endpoints.saveResumeData.useMutation();
  const [getResumeById] = resumeApi.endpoints.getResumeById.useLazyQuery();

  const loadResumeList = useCallback(async () => {
    if (!uid) return [];
    const result = await refetchResumes().unwrap();
    dispatch(setResumes(result));
    return result;
  }, [uid, refetchResumes, dispatch]);

  const switchResume = useCallback(async (resumeId: string) => {
    if (!uid) return;
    if (resumeId === activeResumeId) return;

    dispatch(setDataLoading(true));

    // Force save the current one first if needed
    if (activeResumeId) {
      dispatch(setSaveStatus('saving'));
      try {
        await saveResumeMutation({ uid, resumeId: activeResumeId, data: currentResumeData }).unwrap();
        dispatch(setSaveStatus('saved'));
      } catch (e) {
        logger.error("Failed to save active resume before switching", e);
      }
    }

    try {
      const result = await getResumeById({ uid, resumeId }).unwrap();
      if (result) {
        dispatch(loadResumeData(result));
        dispatch(setActiveResumeId(resumeId));
        dispatch(setHasUnsyncedChanges(false));
      } else {
         logger.error("Resume not found");
      }
    } catch (e) {
      logger.error("Failed to load resume", e);
    } finally {
      dispatch(setDataLoading(false));
    }
  }, [uid, activeResumeId, currentResumeData, dispatch, saveResumeMutation, getResumeById]);

  const createResume = useCallback(async (title: string = 'Untitled Resume') => {
    if (!uid || isCreating || Boolean(isDuplicating)) return null;
    
    if (resumes.length >= 3) {
      alert("You can only have up to 3 resumes.");
      return null;
    }

    try {
      dispatch(setCreatingResume(true));
      dispatch(setDataLoading(true));
      const newResumeId = await createResumeMutation({ uid, title }).unwrap();
      const newMeta = {
        id: newResumeId,
        title,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      dispatch(addResumeMeta(newMeta));
      
      const newResumeData = {
          ...defaultResume,
          personal: {
              ...defaultResume.personal,
              name: user?.displayName || '',
              email: user?.email || '',
              avatar: user?.photoURL || ''
          }
      };
      dispatch(loadResumeData(newResumeData));
      dispatch(setActiveResumeId(newResumeId));
      return newResumeId;
    } catch (e) {
      logger.error("Failed to create resume", e);
      return null;
    } finally {
      dispatch(setCreatingResume(false));
      dispatch(setDataLoading(false));
    }
  }, [uid, isCreating, isDuplicating, resumes.length, dispatch, user, createResumeMutation]);

  const duplicateResume = useCallback(async (sourceResumeId: string, currentTitle: string) => {
    if (!uid) {
      alert("You need to log in to duplicate resumes.");
      return null;
    }
    if (isCreating || Boolean(isDuplicating)) return null;

    if (resumes.length >= 3) {
      alert("Cannot duplicate: You have reached the maximum limit of 3 resumes.");
      return null;
    }

    try {
      dispatch(setDuplicatingResumeId(sourceResumeId));
      dispatch(setDataLoading(true));
      const newTitle = currentTitle ? `${currentTitle} (Copy)` : 'Untitled Resume (Copy)';
      const newResumeId = await duplicateResumeMutation({ uid, sourceResumeId, newTitle }).unwrap();
      if (!newResumeId) return null;

      const newMeta = {
        id: newResumeId,
        title: newTitle,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      dispatch(addResumeMeta(newMeta));
      return newResumeId;
    } catch (e) {
      logger.error("Failed to duplicate resume", e);
      return null;
    } finally {
      dispatch(setDuplicatingResumeId(null));
      dispatch(setDataLoading(false));
    }
  }, [uid, isCreating, isDuplicating, resumes.length, dispatch, duplicateResumeMutation]);

  const renameResume = useCallback(async (resumeId: string, newTitle: string) => {
    if (!uid) return;
    try {
      await renameResumeMutation({ uid, resumeId, title: newTitle }).unwrap();
      const meta = resumes.find(r => r.id === resumeId);
      if (meta) {
        dispatch(updateResumeMeta({ ...meta, title: newTitle, updatedAt: Date.now() }));
      }
    } catch (e) {
      logger.error("Failed to rename resume", e);
    }
  }, [uid, resumes, dispatch, renameResumeMutation]);

  return {
    resumes: displayResumes,
    activeResumeId,
    loadResumeList,
    switchResume,
    createResume,
    duplicateResume,
    renameResume,
    deleteResume,
    executeDeleteResume,
    isCreating,
    isDuplicating,
    isListLoading,
    isListFetching,
    isListError,
    refetchResumes,
  };
}
