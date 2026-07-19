import { configureStore } from '@reduxjs/toolkit';
import resumeReducer from './resumeSlice';
import aiReducer from './aiSlice';
import { resumeApi } from './resumeApi';

export const store = configureStore({
  reducer: {
    resume: resumeReducer,
    ai: aiReducer,
    [resumeApi.reducerPath]: resumeApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(resumeApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
