import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import resumeReducer from './resumeSlice';
import resumeManagerReducer from './resumeManagerSlice';
import aiReducer from './aiSlice';
import atsReducer from './atsSlice';
import onboardingReducer from './onboardingSlice';
import { resumeApi } from './resumeApi';
import { idbStorage } from './idbStorage';

const resumePersistConfig = {
  key: 'resume',
  storage: idbStorage,
  whitelist: ['data', 'isGuestResumeCreated'], // Persist data and guest creation flag
};

const aiPersistConfig = {
  key: 'ai',
  storage: idbStorage,
  whitelist: ['providers', 'activeProviderId'], // Only persist config, not modal state or generation status
};

const rootReducer = combineReducers({
  resume: persistReducer(resumePersistConfig, resumeReducer),
  resumeManager: resumeManagerReducer,
  ai: persistReducer(aiPersistConfig, aiReducer),
  ats: atsReducer,
  onboarding: onboardingReducer,
  [resumeApi.reducerPath]: resumeApi.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(resumeApi.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
