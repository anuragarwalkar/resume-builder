import React, { type PropsWithChildren } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTemplateSelector } from './useTemplateSelector';
import { Provider } from 'react-redux';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import resumeReducer from '../store/resumeSlice';
import { trackTemplateChange } from '../services/analyticsService';
import { TEMPLATES } from '../data/designOptions';

vi.mock('../services/analyticsService', () => ({
  trackTemplateChange: vi.fn(),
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

describe('useTemplateSelector', () => {
  it('returns initial templates and resume', () => {
    const { result } = renderHook(() => useTemplateSelector(), { wrapper: Wrapper });
    expect(result.current.templates).toEqual(TEMPLATES);
    expect(result.current.resume).toBeDefined();
    expect(result.current.resume.template).toBe('modern'); // default
  });

  it('selects a new template', () => {
    const { result } = renderHook(() => useTemplateSelector(), { wrapper: Wrapper });
    
    act(() => {
      result.current.selectTemplate('modern');
    });

    expect(result.current.resume.template).toBe('modern');
    expect(trackTemplateChange).toHaveBeenCalledWith('modern');
  });

  it('gets preview data without mutating store', () => {
    const { result } = renderHook(() => useTemplateSelector(), { wrapper: Wrapper });
    
    let previewData: any;
    act(() => {
      previewData = result.current.getPreviewData('minimal');
    });

    // Returned object has minimal
    expect(previewData.template).toBe('minimal');
    // Store remains unchanged (if we didn't call selectTemplate)
    expect(result.current.resume.template).not.toBe('minimal');
  });
});
