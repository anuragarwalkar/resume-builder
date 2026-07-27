import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface OnboardingState {
  tourCompleted: boolean;
  tourActive: boolean;
  currentStep: number;
  preferencesLoaded: boolean;
}

const initialState: OnboardingState = {
  tourCompleted: false,
  tourActive: false,
  currentStep: 0,
  preferencesLoaded: false,
};

export const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    setTourCompleted: (state, action: PayloadAction<boolean>) => {
      state.tourCompleted = action.payload;
      if (action.payload) {
        state.tourActive = false;
      }
    },
    startTour: (state) => {
      state.tourActive = true;
      state.currentStep = 0;
    },
    endTour: (state) => {
      state.tourActive = false;
    },
    nextStep: (state) => {
      state.currentStep += 1;
    },
    prevStep: (state) => {
      if (state.currentStep > 0) {
        state.currentStep -= 1;
      }
    },
    goToStep: (state, action: PayloadAction<number>) => {
      state.currentStep = action.payload;
    },
    setPreferencesLoaded: (state, action: PayloadAction<boolean>) => {
      state.preferencesLoaded = action.payload;
    },
  },
});

export const {
  setTourCompleted,
  startTour,
  endTour,
  nextStep,
  prevStep,
  goToStep,
  setPreferencesLoaded,
} = onboardingSlice.actions;

export default onboardingSlice.reducer;
