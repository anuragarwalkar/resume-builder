import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { loadResume, saveResume, createPublicLink, loadResumeByPublicLink, checkLinkAvailability } from '../firebase/firestoreService';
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
    generatePublicLink: builder.mutation<string, { uid: string; customLinkId: string }>({
      queryFn: async ({ uid, customLinkId }) => {
        try {
          const linkId = await createPublicLink(uid, customLinkId);
          return { data: linkId };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
    }),
    getPublicResume: builder.query<ResumeData | null, string>({
      queryFn: async (linkId) => {
        try {
          const data = await loadResumeByPublicLink(linkId);
          return { data };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
    }),
    checkLinkAvailability: builder.query<boolean, string>({
      queryFn: async (linkId) => {
        try {
          const isAvailable = await checkLinkAvailability(linkId);
          return { data: isAvailable };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
    }),
  }),
});

export const { useGetResumeQuery, useSaveResumeDataMutation, useGeneratePublicLinkMutation, useGetPublicResumeQuery, useCheckLinkAvailabilityQuery } = resumeApi;
