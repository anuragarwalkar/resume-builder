import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGetResumeQuery, useSaveResumeDataMutation } from '../../store/resumeApi';
import { useDispatch, useSelector } from 'react-redux';
import { loadResumeData, setDataLoading, setSaveStatus, setIsOffline, setHasUnsyncedChanges } from '../../store/resumeSlice';
import type { RootState } from '../../store';
import { defaultResume } from '../../data/defaultResume';
import type { ResumeData } from '../../types/resume';

export function ResumeSyncProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.uid;
  const dispatch = useDispatch();

  const { data: savedResume, isError: loadError, isSuccess: loadSuccess } = useGetResumeQuery(uid as string, {
    skip: !uid || authLoading,
  });

  const [saveResumeMutation, { isLoading: isSaving, isError: isSaveError, isSuccess: isSaveSuccess }] = useSaveResumeDataMutation();

  const currentResumeData = useSelector((state: RootState) => state.resume.data);
  const isOffline = useSelector((state: RootState) => state.resume.isOffline);
  const hasUnsyncedChanges = useSelector((state: RootState) => state.resume.hasUnsyncedChanges);

  const [initializedUid, setInitializedUid] = useState<string | null | undefined>('UNINITIALIZED');

  // Network status listeners
  useEffect(() => {
    const handleOnline = async () => {
      dispatch(setIsOffline(false));
      
      // If we came back online and have unsynced changes for an authenticated user, sync them!
      if (uid && hasUnsyncedChanges) {
        dispatch(setSaveStatus('saving'));
        try {
          await saveResumeMutation({ uid, data: currentResumeData }).unwrap();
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

    // Initial check
    dispatch(setIsOffline(!navigator.onLine));

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [dispatch, uid, saveResumeMutation, hasUnsyncedChanges, currentResumeData]);

  // 1. Initial Load Logic
  useEffect(() => {
    if (authLoading) return;
    if (initializedUid === uid) return;

    const initializeData = async () => {
      if (user) {
        // Authenticated user path
        if (loadError) {
          // Firebase load error (likely offline, or permission error). 
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
          return;
        }

        if (!loadSuccess && !isOffline) return; 
        if (!loadSuccess && isOffline) {
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
          return;
        }

        if (savedResume) {
          // We have a resume in Firebase. But we might have a locally persisted newer one if we were offline
          // We will trust the redux-persist state if it has unsynced changes
          if (hasUnsyncedChanges) {
             setInitializedUid(uid);
             dispatch(setDataLoading(false));
             
             // Trigger sync of our newer local data
             if (!isOffline && uid) {
               saveResumeMutation({ uid, data: currentResumeData }).catch(console.error);
             }
             return;
          }

          // Has Firebase data, load it
          const safeResume: ResumeData = {
            ...defaultResume,
            ...savedResume,
            personal: { ...defaultResume.personal, ...(savedResume.personal || {}) },
            experience: savedResume.experience || [],
            education: savedResume.education || [],
            skills: savedResume.skills || [],
            projects: savedResume.projects || [],
            certifications: savedResume.certifications || [],
            sectionOrder: savedResume.sectionOrder || defaultResume.sectionOrder,
          };

          if (!safeResume.personal.name && user?.displayName) safeResume.personal.name = user.displayName;
          if (!safeResume.personal.email && user?.email) safeResume.personal.email = user.email;
          if (!safeResume.personal.avatar && user?.photoURL) safeResume.personal.avatar = user.photoURL;
          
          dispatch(loadResumeData(safeResume));
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
        } else {
          // No Firebase data, but user is logged in. Use whatever is in redux-persist (or defaults)
          const initialResume = {
            ...currentResumeData,
            personal: { 
              ...currentResumeData.personal, 
              name: currentResumeData.personal.name || user.displayName || '',
              email: currentResumeData.personal.email || user.email || '',
              avatar: currentResumeData.personal.avatar || user.photoURL || ''
            },
          };
          
          dispatch(loadResumeData(initialResume));
          
          if (!isOffline) {
            saveResumeMutation({ uid: user.uid, data: initialResume }).catch(e => console.warn('Background save failed', e));
          } else {
            dispatch(setHasUnsyncedChanges(true));
          }
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
        }
      } else {
        // Unauthenticated user path (redux-persist already loaded the data from storage)
        setInitializedUid(uid);
        dispatch(setDataLoading(false));
      }
    };

    initializeData();
  }, [user, uid, loadSuccess, loadError, savedResume, initializedUid, dispatch, saveResumeMutation, authLoading, isOffline, hasUnsyncedChanges, currentResumeData]);

  // Update save status for Firebase saves
  useEffect(() => {
    // We only hook into RTK Query save statuses if there's a uid
    // For local saves, we handle it in the timeout manually
    if (!uid) return;

    if (isSaving) dispatch(setSaveStatus('saving'));
    else if (isSaveError) {
      if (!isOffline) {
        dispatch(setSaveStatus('error'));
        setTimeout(() => dispatch(setSaveStatus('idle')), 3000);
      }
    }
    else if (isSaveSuccess) {
      dispatch(setSaveStatus('saved'));
      dispatch(setHasUnsyncedChanges(false));
      setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
    }
  }, [isSaving, isSaveError, isSaveSuccess, dispatch, uid, isOffline]);

  // 2. Auto-save Logic
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedResume = useRef<ResumeData | null>(null);

  // Reset last saved on user change
  useEffect(() => {
    lastSavedResume.current = null;
    dispatch(setDataLoading(true));
  }, [uid, dispatch]);

  useEffect(() => {
    if (initializedUid !== uid) return;
    if (lastSavedResume.current === currentResumeData) return;

    if (lastSavedResume.current === null) {
      // First time we are enabled (data just loaded). Skip the initial save.
      lastSavedResume.current = currentResumeData;
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      if (uid) {
        if (isOffline) {
          // Authenticated but offline
          dispatch(setHasUnsyncedChanges(true));
          dispatch(setSaveStatus('saved'));
          setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
        } else {
          // Authenticated and online
          saveResumeMutation({ uid, data: currentResumeData });
        }
      } else {
        // Unauthenticated: redux-persist automatically saves locally
        dispatch(setSaveStatus('saving'));
        setTimeout(() => {
            dispatch(setSaveStatus('saved'));
            setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
        }, 300);
      }
    }, 1500);

    lastSavedResume.current = currentResumeData;

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentResumeData, initializedUid, uid, saveResumeMutation, dispatch, isOffline]);

  return <>{children}</>;
}

