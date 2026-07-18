import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { loadResume, saveResume } from '../firebase/firestoreService';
import type { ResumeData } from '../types/resume';

export const resumeApi = createApi({
  reducerPath: 'resumeApi',
  baseQuery: fakeBaseQuery(),
  endpoints: (builder) => ({
    getResume: builder.query<ResumeData | null, string>({
      queryFn: async (uid) => {
        try {
          const data = await loadResume(uid);
          return { data };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
    }),
    saveResumeData: builder.mutation<void, { uid: string; data: ResumeData }>({
      queryFn: async ({ uid, data }) => {
        try {
          await saveResume(uid, data);
          return { data: undefined };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
    }),
  }),
});

export const { useGetResumeQuery, useSaveResumeDataMutation } = resumeApi;
