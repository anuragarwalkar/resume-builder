import { get, set } from 'idb-keyval';
import type { GuestProfile } from '../types/guest';

const GUEST_PROFILE_KEY = 'guest-profile';

export const saveGuestProfile = async (profile: GuestProfile): Promise<void> => {
  await set(GUEST_PROFILE_KEY, profile);
  window.dispatchEvent(new CustomEvent('guest-profile-updated'));
};

export const loadGuestProfile = async (): Promise<GuestProfile | null> => {
  const profile = await get(GUEST_PROFILE_KEY);
  return profile || null;
};
