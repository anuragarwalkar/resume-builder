import logger from '../utils/logger';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { loadUserPreferences, saveUserPreferences } from '../firebase/firestoreService';
import {
  setTourCompleted,
  startTour,
  endTour,
  nextStep,
  prevStep,
  goToStep,
  setPreferencesLoaded,
} from '../store/onboardingSlice';
import type { RootState } from '../store';
import { useSearchParams } from 'react-router-dom';

export function useGuidedTour() {
  const dispatch = useDispatch();
  const { user, loading: authLoading } = useAuth();
  const { tourActive, currentStep, preferencesLoaded } = useSelector(
    (state: RootState) => state.onboarding
  );
  
  const [, setSearchParams] = useSearchParams();

  // Load preferences on mount
  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      dispatch(setPreferencesLoaded(true));
      return;
    }

    if (preferencesLoaded) return;

    let isMounted = true;
    const fetchPrefs = async () => {
      try {
        const prefs = await loadUserPreferences(user.uid);
        if (isMounted) {
          const hasSeenTour = prefs?.tourCompleted === true;
          dispatch(setTourCompleted(hasSeenTour));
          dispatch(setPreferencesLoaded(true));

          // Auto-start for first-time users
          if (!hasSeenTour) {
            setTimeout(() => {
              if (isMounted) {
                // Ensure we are in editor mode
                setSearchParams((prev) => {
                  prev.set('mode', 'editor');
                  return prev;
                }, { replace: true });
                dispatch(startTour());
              }
            }, 1500);
          }
        }
      } catch (err) {
        logger.error('Failed to load user preferences:', err);
        if (isMounted) {
          dispatch(setPreferencesLoaded(true));
        }
      }
    };

    fetchPrefs();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading, dispatch, setSearchParams, preferencesLoaded]);

  const markTourCompleted = async () => {
    dispatch(setTourCompleted(true));
    dispatch(endTour());
    if (user) {
      try {
        await saveUserPreferences(user.uid, { tourCompleted: true });
      } catch (err) {
        logger.error('Failed to save user preferences:', err);
      }
    }
  };

  const handleNext = () => {
    dispatch(nextStep());
  };

  const handlePrev = () => {
    dispatch(prevStep());
  };

  const handleSkip = () => {
    markTourCompleted();
  };

  const handleComplete = () => {
    markTourCompleted();
  };

  const restartTour = () => {
    // Ensure we are in editor mode
    setSearchParams((prev) => {
      prev.set('mode', 'editor');
      return prev;
    }, { replace: true });
    
    dispatch(setTourCompleted(false));
    dispatch(startTour());
  };

  return {
    tourActive,
    currentStep,
    preferencesLoaded,
    next: handleNext,
    prev: handlePrev,
    skip: handleSkip,
    complete: handleComplete,
    goToStep: (step: number) => dispatch(goToStep(step)),
    restartTour,
  };
}
