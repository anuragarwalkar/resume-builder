import React, { type PropsWithChildren } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useResumeManager } from './useResumeManager';
import { Provider } from 'react-redux';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import resumeManagerReducer from '../store/resumeManagerSlice';
import resumeReducer from '../store/resumeSlice';
import { resumeApi } from '../store/resumeApi';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn().mockReturnValue({ user: { uid: 'user123' } }),
}));

// Mock RTK Query hooks from resumeApi
vi.mock('../store/resumeApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../store/resumeApi')>();
  return {
    ...actual,
    useListResumesQuery: vi.fn().mockReturnValue({ data: [], refetch: vi.fn(), isLoading: false, isFetching: false, isError: false }),
    useCreateResumeMutation: vi.fn().mockReturnValue([vi.fn()]),
    useDuplicateResumeMutation: vi.fn().mockReturnValue([vi.fn()]),
    useRenameResumeMutation: vi.fn().mockReturnValue([vi.fn()]),
    resumeApi: {
      ...actual.resumeApi,
      endpoints: {
        saveResumeData: { useMutation: vi.fn().mockReturnValue([vi.fn()]) },
        getResumeById: { useLazyQuery: vi.fn().mockReturnValue([vi.fn()]) },
      },
      reducerPath: 'resumeApi',
      reducer: (state = {}) => state,
      middleware: () => (next: any) => (action: any) => next(action),
    }
  };
});

vi.mock('./useDeleteResume', () => ({
  useDeleteResume: vi.fn().mockReturnValue({ requestDeleteResume: vi.fn(), executeDeleteResume: vi.fn() }),
}));

function setupStore() {
  return configureStore({
    reducer: combineReducers({
      resumeManager: resumeManagerReducer,
      resume: resumeReducer,
      resumeApi: (state = {}) => state,
    }),
  });
}

function Wrapper({ children }: PropsWithChildren<{}>) {
  return <Provider store={setupStore()}>{children}</Provider>;
}

describe('useResumeManager', () => {
  it('initializes and returns expected API', () => {
    const { result } = renderHook(() => useResumeManager(), { wrapper: Wrapper });
    expect(result.current.resumes).toEqual([]);
    expect(typeof result.current.createResume).toBe('function');
    expect(typeof result.current.switchResume).toBe('function');
  });
});
