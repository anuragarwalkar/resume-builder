import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGetResumeQuery, useSaveResumeDataMutation } from '../../store/resumeApi';
import { useDispatch, useSelector } from 'react-redux';
import { loadResumeData, setPersonal, setDataLoading, setSaveStatus, setIsOffline, setHasUnsyncedChanges } from '../../store/resumeSlice';
import type { RootState } from '../../store';
import { defaultResume } from '../../data/defaultResume';
import type { ResumeData, PersonalInfo } from '../../types/resume';
import { localSyncService } from '../../services/localSyncService';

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
      if (uid) {
        const localPayload = await localSyncService.loadLocalResume();
        if (localPayload && localPayload.isPendingSync) {
          dispatch(setSaveStatus('saving'));
          try {
            await saveResumeMutation({ uid, data: localPayload.data }).unwrap();
            dispatch(setHasUnsyncedChanges(false));
            localSyncService.saveLocalResume(localPayload.data, false).catch(console.error);
            dispatch(setSaveStatus('saved'));
            setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
          } catch (e) {
            console.error('Failed to sync offline changes on reconnection', e);
            dispatch(setSaveStatus('error'));
          }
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
  }, [dispatch, uid, saveResumeMutation]);

  // 1. Initial Load Logic
  useEffect(() => {
    if (authLoading) return;
    if (initializedUid === uid) return;

    const initializeData = async () => {
      if (user) {
        // Authenticated user path
        const localPayload = await localSyncService.loadLocalResume();
        const hasPendingLocalSync = localPayload?.isPendingSync || false;
        
        // Ensure Redux knows if we have pending syncs right from start
        if (hasUnsyncedChanges !== hasPendingLocalSync) {
          dispatch(setHasUnsyncedChanges(hasPendingLocalSync));
        }

        if (loadError) {
          // Firebase load error (likely offline, or permission error). 
          // Safely fallback to local payload if it exists.
          if (localPayload) {
            dispatch(loadResumeData(localPayload.data));
          } else {
            const autofill: Partial<PersonalInfo> = {};
            if (user.displayName) autofill.name = user.displayName;
            if (user.email) autofill.email = user.email;
            if (user.photoURL) autofill.avatar = user.photoURL;
            dispatch(setPersonal(autofill));
          }
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
          return;
        }

        if (!loadSuccess && !isOffline) return; 
        if (!loadSuccess && isOffline) {
          // Offline initialization (use local if available)
          if (localPayload) {
            dispatch(loadResumeData(localPayload.data));
          } else {
            const autofill: Partial<PersonalInfo> = {};
            if (user.displayName) autofill.name = user.displayName;
            if (user.email) autofill.email = user.email;
            if (user.photoURL) autofill.avatar = user.photoURL;
            dispatch(setPersonal(autofill));
          }
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
          return;
        }

        if (savedResume) {
          // Check if we have newer local data pending sync (from a previous offline session)
          let dataToLoad = savedResume;
          
          if (localPayload && localPayload.isPendingSync) {
             dataToLoad = localPayload.data;
          }

          // Has Firebase data, load it
          const safeResume: ResumeData = {
            ...defaultResume,
            ...dataToLoad,
            personal: { ...defaultResume.personal, ...(dataToLoad.personal || {}) },
            experience: dataToLoad.experience || [],
            education: dataToLoad.education || [],
            skills: dataToLoad.skills || [],
            projects: dataToLoad.projects || [],
            certifications: dataToLoad.certifications || [],
            sectionOrder: dataToLoad.sectionOrder || defaultResume.sectionOrder,
          };

          if (!safeResume.personal.name && user?.displayName) safeResume.personal.name = user.displayName;
          if (!safeResume.personal.email && user?.email) safeResume.personal.email = user.email;
          if (!safeResume.personal.avatar && user?.photoURL) safeResume.personal.avatar = user.photoURL;
          
          dispatch(loadResumeData(safeResume));
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
          
          // If we came online and have pending changes, trigger a sync
          if (hasPendingLocalSync && !isOffline && uid) {
            saveResumeMutation({ uid, data: dataToLoad }).catch(console.error);
          }
        } else {
          // No Firebase data, but user is logged in. 
          const initialResume = localPayload?.data || {
            ...defaultResume,
            personal: { 
              ...defaultResume.personal, 
              name: user.displayName || '',
              email: user.email || '',
              avatar: user.photoURL || ''
            },
          };
          
          if (!localPayload) {
            const autofill: Partial<PersonalInfo> = {};
            if (user.displayName) autofill.name = user.displayName;
            if (user.email) autofill.email = user.email;
            if (user.photoURL) autofill.avatar = user.photoURL;
            dispatch(setPersonal(autofill));
          } else {
            dispatch(loadResumeData(initialResume));
          }
          
          if (!isOffline) {
            saveResumeMutation({ uid: user.uid, data: initialResume }).catch(e => console.warn('Background save failed', e));
          } else {
            localSyncService.saveLocalResume(initialResume, true).catch(console.error);
            dispatch(setHasUnsyncedChanges(true));
          }
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
        }
      } else {
        // Unauthenticated user path (load from local storage)
        const localPayload = await localSyncService.loadLocalResume();
        if (localPayload) {
          dispatch(loadResumeData(localPayload.data));
        } else {
          dispatch(loadResumeData(defaultResume));
        }
        setInitializedUid(uid);
        dispatch(setDataLoading(false));
      }
    };

    initializeData();
  }, [user, uid, loadSuccess, loadError, savedResume, initializedUid, dispatch, saveResumeMutation, authLoading, isOffline, hasUnsyncedChanges]);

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
      // Upon successful save to Firebase, mark local IndexedDB as synced
      localSyncService.saveLocalResume(currentResumeData, false).catch(console.error);
      setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
    }
  }, [isSaving, isSaveError, isSaveSuccess, dispatch, uid, isOffline, currentResumeData]);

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
          localSyncService.saveLocalResume(currentResumeData, true).catch(console.error);
          dispatch(setHasUnsyncedChanges(true));
          dispatch(setSaveStatus('saved'));
          setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
        } else {
          // Authenticated and online
          localSyncService.saveLocalResume(currentResumeData, false).catch(console.error);
          saveResumeMutation({ uid, data: currentResumeData });
        }
      } else {
        // Unauthenticated: save locally
        dispatch(setSaveStatus('saving'));
        localSyncService.saveLocalResume(currentResumeData, false).then(() => {
          dispatch(setSaveStatus('saved'));
          setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
        }).catch((e) => {
          console.error('Local save failed', e);
          dispatch(setSaveStatus('error'));
          setTimeout(() => dispatch(setSaveStatus('idle')), 3000);
        });
      }
    }, 1500);

    lastSavedResume.current = currentResumeData;

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentResumeData, initializedUid, uid, saveResumeMutation, dispatch, isOffline]);

  return <>{children}</>;
}
