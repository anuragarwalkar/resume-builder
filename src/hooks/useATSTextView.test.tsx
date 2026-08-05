import React, { type PropsWithChildren } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useATSTextView } from './useATSTextView';
import { Provider } from 'react-redux';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import resumeReducer from '../store/resumeSlice';

// Mock the formatter
vi.mock('../services/atsFormatter', () => ({
  formatResumeForATS: vi.fn().mockReturnValue('Mocked ATS Text'),
}));

function setupStore() {
  return configureStore({
    reducer: combineReducers({
      resume: resumeReducer,
    }),
  });
}

function Wrapper({ children }: PropsWithChildren<{}>) {
  return <Provider store={setupStore()}>{children}</Provider>;
}

describe('useATSTextView', () => {
  it('returns formatted ATS text', () => {
    const { result } = renderHook(() => useATSTextView(), { wrapper: Wrapper });
    expect(result.current.atsText).toBe('Mocked ATS Text');
  });
});
