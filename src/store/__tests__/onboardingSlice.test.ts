import { describe, it, expect } from 'vitest';
import onboardingReducer, {
  setTourCompleted,
  startTour,
  endTour,
  nextStep,
  prevStep,
  goToStep,
  setPreferencesLoaded,
} from '../onboardingSlice';

describe('onboardingSlice', () => {
  const initialState = {
    tourCompleted: false,
    tourActive: false,
    currentStep: 0,
    preferencesLoaded: false,
  };

  it('should handle initial state', () => {
    expect(onboardingReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle setTourCompleted', () => {
    const actual1 = onboardingReducer({ ...initialState, tourActive: true }, setTourCompleted(true));
    expect(actual1.tourCompleted).toBe(true);
    expect(actual1.tourActive).toBe(false);

    const actual2 = onboardingReducer({ ...initialState, tourActive: true }, setTourCompleted(false));
    expect(actual2.tourCompleted).toBe(false);
    expect(actual2.tourActive).toBe(true); // Should remain unchanged
  });

  it('should handle startTour', () => {
    const actual = onboardingReducer({ ...initialState, currentStep: 5 }, startTour());
    expect(actual.tourActive).toBe(true);
    expect(actual.currentStep).toBe(0);
  });

  it('should handle endTour', () => {
    const actual = onboardingReducer({ ...initialState, tourActive: true }, endTour());
    expect(actual.tourActive).toBe(false);
  });

  it('should handle nextStep', () => {
    const actual = onboardingReducer(initialState, nextStep());
    expect(actual.currentStep).toBe(1);
  });

  it('should handle prevStep', () => {
    const state = { ...initialState, currentStep: 2 };
    const actual = onboardingReducer(state, prevStep());
    expect(actual.currentStep).toBe(1);

    // Should not go below 0
    const actual2 = onboardingReducer(initialState, prevStep());
    expect(actual2.currentStep).toBe(0);
  });

  it('should handle goToStep', () => {
    const actual = onboardingReducer(initialState, goToStep(4));
    expect(actual.currentStep).toBe(4);
  });

  it('should handle setPreferencesLoaded', () => {
    const actual = onboardingReducer(initialState, setPreferencesLoaded(true));
    expect(actual.preferencesLoaded).toBe(true);
  });
});
