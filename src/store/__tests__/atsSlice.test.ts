import { describe, it, expect } from 'vitest';
import atsReducer, {
  setResult,
  setStatus,
  setError,
  appendStreamText,
  resetStream,
  toggleAIReview,
  setATSViewMode,
} from '../atsSlice';
import type { ATSResult } from '../../types/ats';

describe('atsSlice', () => {
  const initialState = {
    result: null,
    status: 'idle' as const,
    error: null,
    streamedText: '',
    useAIReview: false,
    viewMode: 'analysis' as const,
  };

  it('should handle initial state', () => {
    expect(atsReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle setResult', () => {
    const mockResult: ATSResult = {
      overallScore: 85,
      grade: 'B',
      sections: [],
      timestamp: 123456789,
      isAIEnhanced: false,
    };
    const actual = atsReducer(initialState, setResult(mockResult));
    expect(actual.result).toEqual(mockResult);
  });

  it('should handle setStatus', () => {
    const actual = atsReducer(initialState, setStatus('analyzing'));
    expect(actual.status).toEqual('analyzing');
  });

  it('should handle setError', () => {
    const actual = atsReducer(initialState, setError('Network error'));
    expect(actual.error).toEqual('Network error');
  });

  it('should handle appendStreamText', () => {
    let state = atsReducer(initialState, appendStreamText('Hello '));
    state = atsReducer(state, appendStreamText('World'));
    expect(state.streamedText).toEqual('Hello World');
  });

  it('should handle resetStream', () => {
    const state = { ...initialState, streamedText: 'Some text' };
    const actual = atsReducer(state, resetStream());
    expect(actual.streamedText).toEqual('');
  });

  it('should handle toggleAIReview', () => {
    const actual = atsReducer(initialState, toggleAIReview(true));
    expect(actual.useAIReview).toEqual(true);
  });

  it('should handle setATSViewMode', () => {
    const actual = atsReducer(initialState, setATSViewMode('ats'));
    expect(actual.viewMode).toEqual('ats');
  });
});
