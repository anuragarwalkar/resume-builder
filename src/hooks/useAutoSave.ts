import { useEffect, useRef, useState, useCallback } from 'react';
import { saveResume } from '../firebase/firestoreService';
import type { ResumeData } from '../types/resume';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const DEBOUNCE_MS = 1500;

/**
 * Auto-save resume to Firestore with debounce.
 * - Skips if `uid` is undefined or `enabled` is false.
 * - Returns current save status for UI display.
 */
export function useAutoSave(resume: ResumeData, uid: string | undefined, enabled: boolean = true) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedResume = useRef<ResumeData | null>(null);

  // Reset lastSavedResume when user changes so we don't carry over state
  useEffect(() => {
    lastSavedResume.current = null;
  }, [uid]);

  const save = useCallback(
    async (data: ResumeData) => {
      if (!uid) return;
      setSaveStatus('saving');
      try {
        await saveResume(uid, data);
        setSaveStatus('saved');
        // Reset to idle after 2s
        setTimeout(() => setSaveStatus('idle'), 2000);
      } catch (err) {
        console.error('Auto-save failed:', err);
        setSaveStatus('error');
        setTimeout(() => setSaveStatus('idle'), 3000);
      }
    },
    [uid]
  );

  useEffect(() => {
    if (!enabled || !uid) return;

    if (lastSavedResume.current === resume) return;

    if (lastSavedResume.current === null) {
      // First time we are enabled (data just loaded). Skip the initial save.
      lastSavedResume.current = resume;
      return;
    }

    // Clear previous debounce timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      save(resume);
    }, DEBOUNCE_MS);
    
    lastSavedResume.current = resume;

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [resume, uid, enabled, save]);

  return { saveStatus };
}
