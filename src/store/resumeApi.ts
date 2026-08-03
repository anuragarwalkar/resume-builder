import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { 
  loadResumeById, 
  saveResumeById, 
  createPublicLink, 
  removePublicLink,
  loadResumeByPublicLink, 
  checkLinkAvailability,
  listResumes,
  createNewResume,
  duplicateResumeById,
  renameResume,
  deleteResumeById
} from '../firebase/firestoreService';
import type { ResumeData } from '../types/resume';
import type { ResumeMeta } from '../types/resumeManager';

export const resumeApi = createApi({
  reducerPath: 'resumeApi',
  baseQuery: fakeBaseQuery(),
  tagTypes: ['Resumes', 'Resume'],
  endpoints: (builder) => ({
    getResumeById: builder.query<ResumeData | null, { uid: string, resumeId: string }>({
      queryFn: async ({ uid, resumeId }) => {
        try {
          const data = await loadResumeById(uid, resumeId);
          return { data };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
    }),
    saveResumeData: builder.mutation<void, { uid: string; resumeId: string; data: ResumeData, title?: string }>({
      queryFn: async ({ uid, resumeId, data, title }) => {
        try {
          await saveResumeById(uid, resumeId, data, title);
          return { data: undefined };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
    }),
    generatePublicLink: builder.mutation<string, { uid: string; resumeId: string; customLinkId: string }>({
      queryFn: async ({ uid, resumeId, customLinkId }) => {
        try {
          const linkId = await createPublicLink(uid, resumeId, customLinkId);
          return { data: linkId };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
    }),
    removePublicLink: builder.mutation<void, { uid: string; resumeId: string; currentLinkId: string }>({
      queryFn: async ({ uid, resumeId, currentLinkId }) => {
        try {
          await removePublicLink(uid, resumeId, currentLinkId);
          return { data: undefined };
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
    listResumes: builder.query<ResumeMeta[], string>({
      queryFn: async (uid) => {
        try {
          const resumes = await listResumes(uid);
          return { data: resumes };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
      providesTags: ['Resumes'],
    }),
    createResume: builder.mutation<string, { uid: string, title?: string }>({
      queryFn: async ({ uid, title }) => {
        try {
          const resumeId = await createNewResume(uid, title);
          return { data: resumeId };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
      invalidatesTags: ['Resumes'],
    }),
    duplicateResume: builder.mutation<string | null, { uid: string; sourceResumeId: string; newTitle: string }>({
      queryFn: async ({ uid, sourceResumeId, newTitle }) => {
        try {
          const newResumeId = await duplicateResumeById(uid, sourceResumeId, newTitle);
          return { data: newResumeId };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
      invalidatesTags: ['Resumes'],
    }),
    renameResume: builder.mutation<void, { uid: string, resumeId: string, title: string }>({
      queryFn: async ({ uid, resumeId, title }) => {
        try {
          await renameResume(uid, resumeId, title);
          return { data: undefined };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
      invalidatesTags: ['Resumes'],
    }),
    deleteResume: builder.mutation<void, { uid: string, resumeId: string }>({
      queryFn: async ({ uid, resumeId }) => {
        try {
          await deleteResumeById(uid, resumeId);
          return { data: undefined };
        } catch (error: any) {
          return { error: { message: error.message } };
        }
      },
      invalidatesTags: ['Resumes'],
    }),
  }),
});

export const { 
  useGetResumeByIdQuery, 
  useSaveResumeDataMutation, 
  useGeneratePublicLinkMutation, 
  useRemovePublicLinkMutation,
  useGetPublicResumeQuery, 
  useCheckLinkAvailabilityQuery,
  useListResumesQuery,
  useCreateResumeMutation,
  useDuplicateResumeMutation,
  useRenameResumeMutation,
  useDeleteResumeMutation
} = resumeApi;
