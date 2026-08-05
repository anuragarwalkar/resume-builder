import { type PropsWithChildren } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDeleteResume } from './useDeleteResume';
import { Provider } from 'react-redux';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import resumeManagerReducer from '../store/resumeManagerSlice';
import resumeReducer from '../store/resumeSlice';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn().mockReturnValue({ user: { uid: 'user123' } }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

vi.mock('../store/resumeApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../store/resumeApi')>();
  return {
    ...actual,
    useDeleteResumeMutation: vi.fn().mockReturnValue([vi.fn()]),
    resumeApi: {
      ...actual.resumeApi,
      endpoints: {
        getResumeById: { useLazyQuery: vi.fn().mockReturnValue([vi.fn()]) },
      },
      reducerPath: 'resumeApi',
      reducer: (state = {}) => state,
      middleware: () => (next: any) => (action: any) => next(action),
    }
  };
});

function setupStore() {
  return configureStore({
    reducer: combineReducers({
      resumeManager: resumeManagerReducer,
      resume: resumeReducer,
      resumeApi: (state = {}) => state,
    }),
  });
}



describe('useDeleteResume', () => {
  it('returns expected API and opens modal on requestDeleteResume', async () => {
    const store = setupStore();
    const customWrapper = ({ children }: PropsWithChildren<{}>) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result } = renderHook(() => useDeleteResume(), { wrapper: customWrapper });

    act(() => {
      result.current.requestDeleteResume('123');
    });

    const state = store.getState();
    expect(state.resumeManager.deleteModal.isOpen).toBe(true);
    expect(state.resumeManager.deleteModal.resumeId).toBe('123');
  });
});
