import logger from '../../utils/logger';
import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDispatch, useSelector } from 'react-redux';
import { setIsOffline, setHasUnsyncedChanges, setSaveStatus, setSaveError, setDataLoading } from '../../store/resumeSlice';
import type { RootState } from '../../store';
import { useResumeManager } from '../../hooks/useResumeManager';
import { resumeApi } from '../../store/resumeApi';

function extractErrorMessage(e: unknown): string {
  if (typeof e === 'object' && e !== null && 'message' in e && typeof (e as Record<string, unknown>).message === 'string') {
    return (e as { message: string }).message;
  }
  if (typeof e === 'string') return e;
  return 'Failed to save to cloud.';
}

export function ResumeSyncProvider({ children, routeResumeId }: { children: React.ReactNode, routeResumeId?: string }) {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.uid;
  const dispatch = useDispatch();

  const { activeResumeId, loadResumeList, switchResume, createResume } = useResumeManager();

  const currentResumeData = useSelector((state: RootState) => state.resume.data);
  const isOffline = useSelector((state: RootState) => state.resume.isOffline);
  const hasUnsyncedChanges = useSelector((state: RootState) => state.resume.hasUnsyncedChanges);

  const [initializedUid, setInitializedUid] = useState<string | null | undefined>('UNINITIALIZED');

  // We use the direct mutation hook for saving
  const [saveResumeMutation] = resumeApi.endpoints.saveResumeData.useMutation();

  // Network status listeners
  useEffect(() => {
    const handleOnline = async () => {
      dispatch(setIsOffline(false));
      
      if (uid && hasUnsyncedChanges && activeResumeId) {
        dispatch(setSaveStatus('saving'));
        try {
          await saveResumeMutation({ uid, resumeId: activeResumeId, data: currentResumeData }).unwrap();
          dispatch(setHasUnsyncedChanges(false));
          dispatch(setSaveStatus('saved'));
          setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
        } catch (e) {
          logger.error('Failed to sync offline changes on reconnection', e);
          const errMsg = extractErrorMessage(e);
          dispatch(setSaveError(errMsg));
          dispatch(setSaveStatus('error'));
        }
      }
    };

    const handleOffline = () => {
      dispatch(setIsOffline(true));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    dispatch(setIsOffline(!navigator.onLine));

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [dispatch, uid, activeResumeId, saveResumeMutation, hasUnsyncedChanges, currentResumeData]);

  // Initial Load Logic
  useEffect(() => {
    if (authLoading) return;
    if (initializedUid === uid) return;

    const initializeData = async () => {
      if (user) {
        let loadedResumes: { id: string }[] = [];
        try {
          loadedResumes = await loadResumeList();
        } catch (e) {
          logger.error("Failed to load resume list during initialization", e);
        }
        
        // Handle setting active resume after list loads safely
        if (routeResumeId && loadedResumes.find((r) => r.id === routeResumeId)) {
          if (activeResumeId !== routeResumeId) switchResume(routeResumeId);
        } else if (loadedResumes.length === 0 && activeResumeId === null) {
          createResume("My Resume");
        } else if (loadedResumes.length > 0 && !activeResumeId) {
          switchResume(loadedResumes[0].id);
        }
        
        setInitializedUid(uid);
      } else {
        setInitializedUid(uid);
        if (routeResumeId && activeResumeId !== routeResumeId) {
          dispatch({ type: 'resumeManager/setActiveResumeId', payload: routeResumeId });
        }
        dispatch(setDataLoading(false));
      }
    };

    initializeData();
  }, [user, uid, authLoading, initializedUid, loadResumeList, dispatch, activeResumeId, switchResume, createResume, routeResumeId]);

  // Handle route changes after initialization (e.g. from dropdown or back button)
  useEffect(() => {
    if (initializedUid !== uid) return;
    if (routeResumeId && activeResumeId && routeResumeId !== activeResumeId) {
      switchResume(routeResumeId);
    }
  }, [routeResumeId, activeResumeId, initializedUid, uid, switchResume]);


  // Auto-save Logic
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedResume = useRef<any>(null);

  useEffect(() => {
    if (initializedUid !== uid) return;
    if (lastSavedResume.current === currentResumeData) return;

    if (lastSavedResume.current === null) {
      lastSavedResume.current = currentResumeData;
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      if (uid && activeResumeId) {
        if (isOffline) {
          dispatch(setHasUnsyncedChanges(true));
          dispatch(setSaveStatus('saved'));
          setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
        } else {
          dispatch(setSaveStatus('saving'));
          saveResumeMutation({ uid, resumeId: activeResumeId, data: currentResumeData })
            .unwrap()
            .then(() => {
                dispatch(setHasUnsyncedChanges(false));
                dispatch(setSaveStatus('saved'));
                setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
            })
            .catch((e) => {
                logger.error("Auto-save failed", e);
                const errMsg = extractErrorMessage(e);
                dispatch(setSaveError(errMsg));
                dispatch(setSaveStatus('error'));
                if (!errMsg.toLowerCase().includes('300 kb') && !errMsg.toLowerCase().includes('exceeds')) {
                  setTimeout(() => dispatch(setSaveStatus('idle')), 3000);
                }
            });
        }
      }
    }, 1500);

    lastSavedResume.current = currentResumeData;

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentResumeData, initializedUid, uid, activeResumeId, isOffline, dispatch, saveResumeMutation]);

  return <>{children}</>;
}

