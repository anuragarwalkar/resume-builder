import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useResumeDashboard } from '../useResumeDashboard';

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: { uid: 'test-user' } }),
}));

const mockRefetchResumes = vi.fn().mockResolvedValue([]);

vi.mock('../useResumeManager', () => ({
  useResumeManager: () => ({
    resumes: [],
    createResume: vi.fn(),
    renameResume: vi.fn(),
    duplicateResume: vi.fn(),
    deleteResume: vi.fn(),
    isListLoading: false,
    isListFetching: false,
    isListError: true,
    refetchResumes: mockRefetchResumes,
    isCreating: false,
    isDuplicating: null,
  }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock('react-redux', () => ({
  useDispatch: () => vi.fn(),
  useSelector: vi.fn(),
}));

describe('useResumeDashboard hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('handleReload sets isReloading to true for at least 800ms even if refetch completes instantly', async () => {
    const { result } = renderHook(() => useResumeDashboard());

    expect(result.current.isReloading).toBe(false);

    let reloadPromise: Promise<void> | undefined;
    act(() => {
      reloadPromise = result.current.handleReload();
    });

    // Immediately after invoking handleReload, isReloading should be true
    expect(result.current.isReloading).toBe(true);
    expect(mockRefetchResumes).toHaveBeenCalledTimes(1);

    // Advance time by 500ms (less than 800ms minimum wait)
    await act(async () => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current.isReloading).toBe(true);

    // Advance past 800ms
    await act(async () => {
      vi.advanceTimersByTime(350);
      await reloadPromise;
    });

    expect(result.current.isReloading).toBe(false);
  });
});
