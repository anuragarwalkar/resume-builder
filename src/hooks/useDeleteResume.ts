import logger from '../utils/logger';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDeleteResumeMutation, resumeApi } from '../store/resumeApi';
import {
  removeResumeMeta,
  setActiveResumeId,
  closeDeleteModal,
  setDeletingResume,
  setDeleteResumeError,
  openDeleteModal,
} from '../store/resumeManagerSlice';
import { loadResumeData, setHasUnsyncedChanges, setDataLoading } from '../store/resumeSlice';
import type { RootState } from '../store';
import { defaultResume } from '../data/defaultResume';

export function useDeleteResume() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const uid = user?.uid;

  const resumes = useSelector((state: RootState) => state.resumeManager.resumes);
  const activeResumeId = useSelector((state: RootState) => state.resumeManager.activeResumeId);

  const [deleteResumeMutation] = useDeleteResumeMutation();
  const [getResumeById] = resumeApi.endpoints.getResumeById.useLazyQuery();

  const handleActiveResumeDeletion = useCallback(async (deletedId: string) => {
    if (activeResumeId !== deletedId) return;

    const remaining = resumes.filter((r) => r.id !== deletedId);
    if (remaining.length === 0) {
      dispatch(loadResumeData(defaultResume));
      dispatch(setActiveResumeId(null));
      dispatch(setHasUnsyncedChanges(false));
      navigate('/dashboard', { replace: true });
      return;
    }

    const nextId = remaining[0].id;
    if (!uid) return;

    const result = await getResumeById({ uid, resumeId: nextId }).unwrap();
    if (!result) return;

    dispatch(loadResumeData(result));
    dispatch(setActiveResumeId(nextId));
    dispatch(setHasUnsyncedChanges(false));
  }, [activeResumeId, resumes, uid, dispatch, navigate, getResumeById]);

  const executeDeleteResume = useCallback(async (resumeId: string) => {
    dispatch(setDeletingResume(true));
    dispatch(setDeleteResumeError(null));
    dispatch(setDataLoading(true));

    if (!uid) {
      dispatch(loadResumeData(defaultResume));
      dispatch(setHasUnsyncedChanges(false));
      dispatch({ type: 'resume/setGuestResumeCreated', payload: false });
      dispatch(closeDeleteModal());
      dispatch(setDeletingResume(false));
      dispatch(setDataLoading(false));
      return;
    }

    try {
      await deleteResumeMutation({ uid, resumeId }).unwrap();
      dispatch(removeResumeMeta(resumeId));
      await handleActiveResumeDeletion(resumeId);
      dispatch(closeDeleteModal());
    } catch (e: unknown) {
      logger.error("Failed to delete resume", e);
      const errorMessage = e instanceof Error ? e.message : "Failed to delete resume from server. Please try again.";
      dispatch(setDeleteResumeError(errorMessage));
    } finally {
      dispatch(setDeletingResume(false));
      dispatch(setDataLoading(false));
    }
  }, [uid, dispatch, deleteResumeMutation, handleActiveResumeDeletion]);

  const requestDeleteResume = useCallback(async (resumeId: string, skipConfirm: boolean = false) => {
    if (skipConfirm) {
      await executeDeleteResume(resumeId);
      return;
    }

    const targetResume = resumes.find((r) => r.id === resumeId);
    const resumeTitle = targetResume?.title || 'Untitled Resume';
    dispatch(openDeleteModal({ resumeId, resumeTitle }));
  }, [resumes, dispatch, executeDeleteResume]);

  return {
    executeDeleteResume,
    requestDeleteResume,
  };
}
