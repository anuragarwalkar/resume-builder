import React, { type PropsWithChildren } from 'react';
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSaveErrorBanner } from './useSaveErrorBanner';
import { Provider } from 'react-redux';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import resumeReducer, { setSaveError, setSaveStatus } from '../store/resumeSlice';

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

describe('useSaveErrorBanner', () => {
  it('returns initial state', () => {
    const { result } = renderHook(() => useSaveErrorBanner(), { wrapper: Wrapper });
    expect(result.current.saveStatus).toBe('idle');
    expect(result.current.saveError).toBe(null);
  });

  it('handles dismiss when status is error', () => {
    const store = setupStore();
    store.dispatch(setSaveError('Some error occurred'));
    store.dispatch(setSaveStatus('error'));

    const customWrapper = ({ children }: PropsWithChildren<{}>) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result } = renderHook(() => useSaveErrorBanner(), { wrapper: customWrapper });
    expect(result.current.saveError).toBe('Some error occurred');
    expect(result.current.saveStatus).toBe('error');

    act(() => {
      result.current.handleDismiss();
    });

    expect(result.current.saveError).toBe(null);
    expect(result.current.saveStatus).toBe('idle');
  });

  it('handles dismiss when status is saving (does not reset status)', () => {
    const store = setupStore();
    store.dispatch(setSaveStatus('saving'));
    store.dispatch(setSaveError('Warning: rate limit'));

    const customWrapper = ({ children }: PropsWithChildren<{}>) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result } = renderHook(() => useSaveErrorBanner(), { wrapper: customWrapper });
    expect(result.current.saveError).toBe('Warning: rate limit');
    expect(result.current.saveStatus).toBe('saving');

    act(() => {
      result.current.handleDismiss();
    });

    expect(result.current.saveError).toBe(null);
    expect(result.current.saveStatus).toBe('saving'); // Remains saving
  });
});
