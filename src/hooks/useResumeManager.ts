import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  useListResumesQuery,
  useCreateResumeMutation,
  useDuplicateResumeMutation,
  useRenameResumeMutation,
  useDeleteResumeMutation,
  resumeApi,
} from '../store/resumeApi';
import {
  setResumes,
  setActiveResumeId,
  addResumeMeta,
  updateResumeMeta,
  removeResumeMeta,
} from '../store/resumeManagerSlice';
import {
  loadResumeData,
  setDataLoading,
  setSaveStatus,
  setHasUnsyncedChanges
} from '../store/resumeSlice';
import type { RootState } from '../store';
import { defaultResume } from '../data/defaultResume';

export function useResumeManager() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const uid = user?.uid;

  const resumes = useSelector((state: RootState) => state.resumeManager.resumes);
  const activeResumeId = useSelector((state: RootState) => state.resumeManager.activeResumeId);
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
  const [deleteResumeMutation] = useDeleteResumeMutation();
  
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
        console.error("Failed to save active resume before switching", e);
      }
    }

    try {
      const result = await getResumeById({ uid, resumeId }).unwrap();
      if (result) {
        dispatch(loadResumeData(result));
        dispatch(setActiveResumeId(resumeId));
        dispatch(setHasUnsyncedChanges(false));
      } else {
         console.error("Resume not found");
      }
    } catch (e) {
      console.error("Failed to load resume", e);
    } finally {
      dispatch(setDataLoading(false));
    }
  }, [uid, activeResumeId, currentResumeData, dispatch, saveResumeMutation, getResumeById]);

  const createResume = useCallback(async (title: string = 'Untitled Resume') => {
    if (!uid) return null;
    
    // Check limit
    if (resumes.length >= 3) {
      alert("You can only have up to 3 resumes.");
      return null;
    }

    try {
      dispatch(setDataLoading(true));
      const newResumeId = await createResumeMutation({ uid, title }).unwrap();
      const newMeta = {
        id: newResumeId,
        title,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      dispatch(addResumeMeta(newMeta));
      
      // Auto-switch to the new resume
      // Clear data to defaults, but keep personal info if possible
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
      dispatch(setDataLoading(false));
      
      return newResumeId;
    } catch (e) {
      console.error("Failed to create resume", e);
      dispatch(setDataLoading(false));
      return null;
    }
  }, [uid, resumes.length, dispatch, user, createResumeMutation]);

  const duplicateResume = useCallback(async (sourceResumeId: string, currentTitle: string) => {
    if (!uid) {
      alert("You need to log in to duplicate resumes.");
      return null;
    }

    if (resumes.length >= 3) {
      alert("Cannot duplicate: You have reached the maximum limit of 3 resumes.");
      return null;
    }

    try {
      dispatch(setDataLoading(true));
      const newTitle = currentTitle ? `${currentTitle} (Copy)` : 'Untitled Resume (Copy)';
      const newResumeId = await duplicateResumeMutation({ uid, sourceResumeId, newTitle }).unwrap();
      if (!newResumeId) {
        dispatch(setDataLoading(false));
        return null;
      }

      const newMeta = {
        id: newResumeId,
        title: newTitle,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      dispatch(addResumeMeta(newMeta));
      dispatch(setDataLoading(false));
      return newResumeId;
    } catch (e) {
      console.error("Failed to duplicate resume", e);
      dispatch(setDataLoading(false));
      return null;
    }
  }, [uid, resumes.length, dispatch, duplicateResumeMutation]);

  const renameResume = useCallback(async (resumeId: string, newTitle: string) => {
    if (!uid) return;
    try {
      await renameResumeMutation({ uid, resumeId, title: newTitle }).unwrap();
      const meta = resumes.find(r => r.id === resumeId);
      if (meta) {
        dispatch(updateResumeMeta({ ...meta, title: newTitle, updatedAt: Date.now() }));
      }
    } catch (e) {
      console.error("Failed to rename resume", e);
    }
  }, [uid, resumes, dispatch, renameResumeMutation]);

  const deleteResume = useCallback(async (resumeId: string) => {
    if (!uid) {
      if (!window.confirm("Are you sure you want to delete this resume? All your local data will be lost. This cannot be undone.")) {
        return;
      }
      dispatch(loadResumeData(defaultResume));
      dispatch(setHasUnsyncedChanges(false));
      dispatch({ type: 'resume/setGuestResumeCreated', payload: false });
      return;
    }
    
    if (!window.confirm("Are you sure you want to delete this resume? The public link (if any) will also be deleted. This cannot be undone.")) {
        return;
    }

    dispatch(setDataLoading(true));
    try {
      await deleteResumeMutation({ uid, resumeId }).unwrap();
      dispatch(removeResumeMeta(resumeId));
      
      // If we deleted the active resume, switch to the first available one
      if (activeResumeId === resumeId) {
        const remaining = resumes.filter(r => r.id !== resumeId);
        if (remaining.length > 0) {
            const nextId = remaining[0].id;
            const result = await getResumeById({ uid, resumeId: nextId }).unwrap();
            if (result) {
                dispatch(loadResumeData(result));
                dispatch(setActiveResumeId(nextId));
                dispatch(setHasUnsyncedChanges(false));
            }
        } else {
            dispatch(loadResumeData(defaultResume));
            dispatch(setActiveResumeId(null));
            dispatch(setHasUnsyncedChanges(false));
            navigate('/dashboard', { replace: true });
        }
      }
    } catch (e) {
      console.error("Failed to delete resume", e);
    } finally {
      dispatch(setDataLoading(false));
    }
  }, [uid, resumes, activeResumeId, dispatch, navigate, deleteResumeMutation, getResumeById]);

  return {
    resumes: displayResumes,
    activeResumeId,
    loadResumeList,
    switchResume,
    createResume,
    duplicateResume,
    renameResume,
    deleteResume,
    isListLoading,
    isListFetching,
    isListError,
    refetchResumes,
  };
}
