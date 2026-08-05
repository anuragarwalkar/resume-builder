import { describe, it, expect, vi, beforeEach } from 'vitest';
import { saveGuestProfile, loadGuestProfile } from '../guestProfileService';
import * as idbKeyval from 'idb-keyval';

vi.mock('idb-keyval', () => ({
  get: vi.fn(),
  set: vi.fn(),
}));

describe('guestProfileService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('saves guest profile and dispatches event', async () => {
    const dispatchEventSpy = vi.spyOn(window, 'dispatchEvent');
    const profile = { name: 'Test User', age: '25-34', profession: 'Engineer' };

    await saveGuestProfile(profile);

    expect(idbKeyval.set).toHaveBeenCalledWith('guest-profile', profile);
    expect(dispatchEventSpy).toHaveBeenCalledTimes(1);
    
    // Cleanup
    dispatchEventSpy.mockRestore();
  });

  it('loads guest profile', async () => {
    const profile = { name: 'Test User', age: '25-34', profession: 'Engineer' };
    (idbKeyval.get as any).mockResolvedValue(profile);

    const result = await loadGuestProfile();

    expect(idbKeyval.get).toHaveBeenCalledWith('guest-profile');
    expect(result).toEqual(profile);
  });

  it('returns null if no guest profile', async () => {
    (idbKeyval.get as any).mockResolvedValue(undefined);

    const result = await loadGuestProfile();

    expect(result).toBeNull();
  });
});
