import React, { PropsWithChildren } from 'react';
import { render } from '@testing-library/react';
import type { RenderOptions } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import type { PreloadedStateShapeFromReducersMapObject } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import type { User } from 'firebase/auth';

// As a basic setup we need to import our reducers
import resumeReducer from '../store/resumeSlice';
import resumeManagerReducer from '../store/resumeManagerSlice';
import aiReducer from '../store/aiSlice';
import atsReducer from '../store/atsSlice';
import onboardingReducer from '../store/onboardingSlice';
import { resumeApi } from '../store/resumeApi';
import type { RootState } from '../store';

// We mock AuthContext since we don't want to use real Firebase in tests
// For simplicity in testing, we can define a mock AuthContext if we need it in components
// However, the best way is to mock useAuth if a component uses it, or wrap it in a real context
// If we want a real context wrapper for auth, we should create a MockAuthProvider

// This type interface extends the default options for render from RTL, as well
// as allows the user to specify other things such as initialState, store.
interface ExtendedRenderOptions extends Omit<RenderOptions, 'queries'> {
  preloadedState?: PreloadedStateShapeFromReducersMapObject<RootState>;
  store?: ReturnType<typeof setupStore>;
  route?: string;
}

function setupStore(preloadedState?: PreloadedStateShapeFromReducersMapObject<RootState>) {
  return configureStore({
    reducer: {
      resume: resumeReducer,
      resumeManager: resumeManagerReducer,
      ai: aiReducer,
      ats: atsReducer,
      onboarding: onboardingReducer,
      [resumeApi.reducerPath]: resumeApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
      }).concat(resumeApi.middleware),
    preloadedState,
  });
}

export function renderWithProviders(
  ui: React.ReactElement,
  {
    preloadedState,
    store = setupStore(preloadedState),
    route = '/',
    ...renderOptions
  }: ExtendedRenderOptions = {}
) {
  function Wrapper({ children }: PropsWithChildren<{}>): JSX.Element {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
          {children}
        </MemoryRouter>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}
