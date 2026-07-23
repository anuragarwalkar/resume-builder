import { get, set, del } from 'idb-keyval';
import type { Storage } from 'redux-persist';

export const idbStorage: Storage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      const value = await get(key);
      if (value === undefined) return null;
      return value;
    } catch (err) {
      console.error('Failed to get from idbStorage', err);
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await set(key, value);
    } catch (err) {
      console.error('Failed to set in idbStorage', err);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await del(key);
    } catch (err) {
      console.error('Failed to remove from idbStorage', err);
    }
  },
};
