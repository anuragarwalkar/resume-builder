import { configureStore } from '@reduxjs/toolkit';
import resumeReducer from './resumeSlice';
import { resumeApi } from './resumeApi';

export const store = configureStore({
  reducer: {
    resume: resumeReducer,
    [resumeApi.reducerPath]: resumeApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(resumeApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
