import { useEffect, useRef, useState, useCallback } from 'react';
import { saveResume } from '../firebase/firestoreService';
import type { ResumeData } from '../types/resume';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const DEBOUNCE_MS = 1500;

/**
 * Auto-save resume to Firestore with debounce.
 * - Skips if `uid` is undefined (guest / not logged in).
 * - Returns current save status for UI display.
 */
export function useAutoSave(resume: ResumeData, uid: string | undefined) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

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
    // Skip auto-save on initial mount (data just loaded from Firestore)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (!uid) return;

    // Clear previous debounce timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      save(resume);
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [resume, uid, save]);

  return { saveStatus };
}
