import { get, set, del } from 'idb-keyval';
import type { ResumeData } from '../types/resume';

const RESUME_KEY = 'local_resume_data';

export interface LocalSyncPayload {
  data: ResumeData;
  updatedAt: number;
  isPendingSync: boolean;
}

export const localSyncService = {
  async saveLocalResume(data: ResumeData, isPendingSync: boolean = false): Promise<void> {
    try {
      const payload: LocalSyncPayload = {
        data,
        updatedAt: Date.now(),
        isPendingSync,
      };
      await set(RESUME_KEY, payload);
    } catch (error) {
      console.error('Failed to save resume locally:', error);
      throw error;
    }
  },

  async loadLocalResume(): Promise<LocalSyncPayload | null> {
    try {
      const payload = await get<LocalSyncPayload | ResumeData>(RESUME_KEY);
      
      if (!payload) return null;

      // Handle backwards compatibility for users who have old raw ResumeData in IndexedDB
      if (!('isPendingSync' in payload)) {
        return {
          data: payload as ResumeData,
          updatedAt: Date.now(),
          isPendingSync: false,
        };
      }

      return payload as LocalSyncPayload;
    } catch (error) {
      console.error('Failed to load local resume:', error);
      return null;
    }
  },

  async clearLocalResume(): Promise<void> {
    try {
      await del(RESUME_KEY);
    } catch (error) {
      console.error('Failed to clear local resume:', error);
      throw error;
    }
  }
};
