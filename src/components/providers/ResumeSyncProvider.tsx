import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGetResumeQuery, useSaveResumeDataMutation } from '../../store/resumeApi';
import { useDispatch, useSelector } from 'react-redux';
import { loadResumeData, setPersonal, setDataLoading, setSaveStatus } from '../../store/resumeSlice';
import type { RootState } from '../../store';
import { defaultResume } from '../../data/defaultResume';
import type { ResumeData, PersonalInfo } from '../../types/resume';

export function ResumeSyncProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const dispatch = useDispatch();

  const { data: savedResume, isError: loadError, isSuccess: loadSuccess } = useGetResumeQuery(uid as string, {
    skip: !uid,
  });

  const [saveResumeMutation, { isLoading: isSaving, isError: isSaveError, isSuccess: isSaveSuccess }] = useSaveResumeDataMutation();

  const currentResumeData = useSelector((state: RootState) => state.resume.data);

  const [isInitialized, setIsInitialized] = useState(false);

  // 1. Initial Load Logic
  useEffect(() => {
    if (!uid || !loadSuccess || isInitialized) return;

    if (savedResume) {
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
    } else {
      const autofill: Partial<PersonalInfo> = {};
      if (user?.displayName) autofill.name = user.displayName;
      if (user?.email) autofill.email = user.email;
      if (user?.photoURL) autofill.avatar = user.photoURL;

      dispatch(setPersonal(autofill));

      const initialResume: ResumeData = {
        ...defaultResume,
        personal: { ...defaultResume.personal, ...autofill },
      };
      
      saveResumeMutation({ uid, data: initialResume }).catch(e => console.warn('Background save failed', e));
    }
    
    setIsInitialized(true);
    dispatch(setDataLoading(false));
  }, [uid, loadSuccess, savedResume, isInitialized, user, dispatch, saveResumeMutation]);

  // Handle load errors
  useEffect(() => {
    if (loadError && !isInitialized && user) {
      const autofill: Partial<PersonalInfo> = {};
      if (user.displayName) autofill.name = user.displayName;
      if (user.email) autofill.email = user.email;
      dispatch(setPersonal(autofill));
      setIsInitialized(true);
      dispatch(setDataLoading(false));
    }
  }, [loadError, isInitialized, user, dispatch]);

  // Update save status
  useEffect(() => {
    if (isSaving) dispatch(setSaveStatus('saving'));
    else if (isSaveError) {
      dispatch(setSaveStatus('error'));
      setTimeout(() => dispatch(setSaveStatus('idle')), 3000);
    }
    else if (isSaveSuccess) {
      dispatch(setSaveStatus('saved'));
      setTimeout(() => dispatch(setSaveStatus('idle')), 2000);
    }
  }, [isSaving, isSaveError, isSaveSuccess, dispatch]);


  // 2. Auto-save Logic
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedResume = useRef<ResumeData | null>(null);

  // Reset last saved on user change
  useEffect(() => {
    lastSavedResume.current = null;
    setIsInitialized(false);
    if (uid) {
      dispatch(setDataLoading(true));
    }
  }, [uid, dispatch]);

  useEffect(() => {
    if (!isInitialized || !uid) return;

    if (lastSavedResume.current === currentResumeData) return;

    if (lastSavedResume.current === null) {
      // First time we are enabled (data just loaded). Skip the initial save.
      lastSavedResume.current = currentResumeData;
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      saveResumeMutation({ uid, data: currentResumeData });
    }, 1500);

    lastSavedResume.current = currentResumeData;

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentResumeData, isInitialized, uid, saveResumeMutation]);

  return <>{children}</>;
}
