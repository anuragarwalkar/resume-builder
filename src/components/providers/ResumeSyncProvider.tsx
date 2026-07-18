import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGetResumeQuery, useSaveResumeDataMutation } from '../../store/resumeApi';
import { useDispatch, useSelector } from 'react-redux';
import { loadResumeData, setPersonal, setDataLoading, setSaveStatus } from '../../store/resumeSlice';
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

  const [initializedUid, setInitializedUid] = useState<string | null | undefined>('UNINITIALIZED');

  // 1. Initial Load Logic
  useEffect(() => {
    if (authLoading) return;
    if (initializedUid === uid) return;

    const initializeData = async () => {
      if (user) {
        // Authenticated user path
        if (loadError) {
          const autofill: Partial<PersonalInfo> = {};
          if (user.displayName) autofill.name = user.displayName;
          if (user.email) autofill.email = user.email;
          dispatch(setPersonal(autofill));
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
          return;
        }

        if (!loadSuccess) return; 

        if (savedResume) {
          // Has Firebase data, load it (overwrites local)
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
          // No Firebase data, but user is logged in. 
          // Upload local data to Firebase if exists, otherwise create new
          const localData = await localSyncService.loadLocalResume();
          const initialResume = localData || {
            ...defaultResume,
            personal: { 
              ...defaultResume.personal, 
              name: user.displayName || '',
              email: user.email || '',
              avatar: user.photoURL || ''
            },
          };
          
          if (!localData) {
            const autofill: Partial<PersonalInfo> = {};
            if (user.displayName) autofill.name = user.displayName;
            if (user.email) autofill.email = user.email;
            if (user.photoURL) autofill.avatar = user.photoURL;
            dispatch(setPersonal(autofill));
          } else {
            dispatch(loadResumeData(initialResume));
          }
          
          saveResumeMutation({ uid: user.uid, data: initialResume }).catch(e => console.warn('Background save failed', e));
          setInitializedUid(uid);
          dispatch(setDataLoading(false));
        }
      } else {
        // Unauthenticated user path (load from local storage)
        const localData = await localSyncService.loadLocalResume();
        if (localData) {
          dispatch(loadResumeData(localData));
        } else {
          dispatch(loadResumeData(defaultResume));
        }
        setInitializedUid(uid);
        dispatch(setDataLoading(false));
      }
    };

    initializeData();
  }, [user, uid, loadSuccess, loadError, savedResume, initializedUid, dispatch, saveResumeMutation, authLoading]);

  // Update save status for Firebase saves
  useEffect(() => {
    // We only hook into RTK Query save statuses if there's a uid
    // For local saves, we handle it in the timeout manually
    if (!uid) return;

    if (isSaving) dispatch(setSaveStatus('saving'));
    else if (isSaveError) {
      dispatch(setSaveStatus('error'));
      setTimeout(() => dispatch(setSaveStatus('idle')), 3000);
    }
    else if (isSaveSuccess) {
      dispatch(setSaveStatus('saved'));
      setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
    }
  }, [isSaving, isSaveError, isSaveSuccess, dispatch, uid]);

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
        // Authenticated: save to Firebase
        saveResumeMutation({ uid, data: currentResumeData });
      } else {
        // Unauthenticated: save locally
        dispatch(setSaveStatus('saving'));
        localSyncService.saveLocalResume(currentResumeData).then(() => {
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
  }, [currentResumeData, initializedUid, uid, saveResumeMutation, dispatch]);

  return <>{children}</>;
}
