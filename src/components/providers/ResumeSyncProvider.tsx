import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDispatch, useSelector } from 'react-redux';
import { setIsOffline, setHasUnsyncedChanges, setSaveStatus, setDataLoading } from '../../store/resumeSlice';
import type { RootState } from '../../store';
import { useResumeManager } from '../../hooks/useResumeManager';
import { resumeApi } from '../../store/resumeApi';

export function ResumeSyncProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.uid;
  const dispatch = useDispatch();

  const { resumes, activeResumeId, loadResumeList, switchResume, createResume } = useResumeManager();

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
          console.error('Failed to sync offline changes on reconnection', e);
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
        await loadResumeList();
        
        // We need to check state after loadResumeList updates it, but we can't await Redux state directly here easily.
        // We'll rely on a second effect to handle the "list loaded but no active resume" state.
        setInitializedUid(uid);
      } else {
        setInitializedUid(uid);
        dispatch(setDataLoading(false));
      }
    };

    initializeData();
  }, [user, uid, authLoading, initializedUid, loadResumeList, dispatch]);

  // Handle setting active resume after list loads
  useEffect(() => {
    if (initializedUid !== uid) return;
    if (!uid) return;
    
    // If we have resumes but none active, switch to the first one
    if (resumes.length > 0 && !activeResumeId) {
      switchResume(resumes[0].id);
    }
    
    // If we have no resumes, create one
    if (resumes.length === 0 && activeResumeId === null) {
      createResume("My Resume");
    }
  }, [uid, initializedUid, resumes, activeResumeId, switchResume, createResume]);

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
                console.error("Auto-save failed", e);
                dispatch(setSaveStatus('error'));
                setTimeout(() => dispatch(setSaveStatus('idle')), 3000);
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

