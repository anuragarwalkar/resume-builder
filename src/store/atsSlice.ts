import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ATSResult, ATSStatus } from '../types/ats';

interface ATSState {
  result: ATSResult | null;
  status: ATSStatus;
  error: string | null;
  streamedText: string;
  useAIReview: boolean;
  viewMode: 'analysis' | 'ats';
}

const initialState: ATSState = {
  result: null,
  status: 'idle',
  error: null,
  streamedText: '',
  useAIReview: false,
  viewMode: 'analysis',
};

export const atsSlice = createSlice({
  name: 'ats',
  initialState,
  reducers: {
    setResult: (state, action: PayloadAction<ATSResult | null>) => {
      state.result = action.payload;
    },
    setStatus: (state, action: PayloadAction<ATSStatus>) => {
      state.status = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    appendStreamText: (state, action: PayloadAction<string>) => {
      state.streamedText += action.payload;
    },
    resetStream: (state) => {
      state.streamedText = '';
    },
    toggleAIReview: (state, action: PayloadAction<boolean>) => {
      state.useAIReview = action.payload;
    },
    setATSViewMode: (state, action: PayloadAction<'analysis' | 'ats'>) => {
      state.viewMode = action.payload;
    },
  },
});

export const {
  setResult,
  setStatus,
  setError,
  appendStreamText,
  resetStream,
  toggleAIReview,
  setATSViewMode,
} = atsSlice.actions;

export default atsSlice.reducer;
