import React, { type PropsWithChildren } from 'react';
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useATSViewToggle } from './useATSViewToggle';
import { Provider } from 'react-redux';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import atsReducer from '../store/atsSlice';

// Setup a simple store for this hook
function setupStore() {
  return configureStore({
    reducer: combineReducers({
      ats: atsReducer,
    }),
  });
}

function Wrapper({ children }: PropsWithChildren<{}>) {
  return <Provider store={setupStore()}>{children}</Provider>;
}

describe('useATSViewToggle', () => {
  it('initializes with default viewMode', () => {
    const { result } = renderHook(() => useATSViewToggle(), { wrapper: Wrapper });
    expect(result.current.viewMode).toBe('analysis');
  });

  it('selects ATS view', () => {
    const { result } = renderHook(() => useATSViewToggle(), { wrapper: Wrapper });
    act(() => {
      result.current.selectATSView();
    });
    expect(result.current.viewMode).toBe('ats');
  });

  it('selects Analysis view', () => {
    const { result } = renderHook(() => useATSViewToggle(), { wrapper: Wrapper });
    
    // First set to ats
    act(() => {
      result.current.selectATSView();
    });
    expect(result.current.viewMode).toBe('ats');

    // Then set back to analysis
    act(() => {
      result.current.selectAnalysisView();
    });
    expect(result.current.viewMode).toBe('analysis');
  });
});
