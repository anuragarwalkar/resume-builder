import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useServiceWorkerUpdate } from './useServiceWorkerUpdate';
import { useRegisterSW } from 'virtual:pwa-register/react';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: vi.fn(),
}));

describe('useServiceWorkerUpdate', () => {
  it('returns expected API', () => {
    const setNeedRefresh = vi.fn();
    const updateServiceWorker = vi.fn();

    (useRegisterSW as any).mockReturnValue({
      needRefresh: [true, setNeedRefresh],
      updateServiceWorker,
    });

    const { result } = renderHook(() => useServiceWorkerUpdate());

    expect(result.current.needRefresh).toBe(true);

    act(() => {
      result.current.updateApp();
    });
    expect(updateServiceWorker).toHaveBeenCalledWith(true);

    act(() => {
      result.current.dismissUpdate();
    });
    expect(setNeedRefresh).toHaveBeenCalledWith(false);
  });
});
