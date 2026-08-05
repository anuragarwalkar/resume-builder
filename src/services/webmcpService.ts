import type { NavigateFunction } from 'react-router-dom';
import type { Store } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { defaultResume } from '../data/defaultResume';
import {
  setPersonal,
  addExperience,
  addEducation,
  addSkill,
  addProject,
  setGuestResumeCreated,
  loadResumeData,
  resetResume,
} from '../store/resumeSlice';
import type { WebMCPToolDefinition } from '../types/webmcp';
import { saveGuestProfile } from './guestProfileService';

export const createWebMCPTools = (
  store: Store<RootState>,
  navigate: NavigateFunction,
  uid?: string | null,
  createResumeAction?: (title?: string) => Promise<string | null>,
  deleteResumeAction?: (resumeId: string, skipConfirm?: boolean) => Promise<void>,
  activeResumeId?: string | null
): WebMCPToolDefinition[] => {
  return [
    {
      name: 'login_as_guest',
      description: 'Start using the resume builder app without Google sign-in. Initializes a guest profile and navigates to the editor.',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Guest name' },
          age: { type: 'string', description: 'Guest age range' },
          profession: { type: 'string', description: 'Guest profession' }
        },
        required: ['name', 'age', 'profession']
      },
      execute: async (args: any) => {
        try {
          const profile = {
            name: args.name,
            age: args.age,
            profession: args.profession
          };
          await saveGuestProfile(profile);
          store.dispatch(setGuestResumeCreated(true));
          navigate('/edit');
          return 'Successfully logged in as guest and navigated to the editor.';
        } catch (error: any) {
          return `Error logging in as guest: ${error.message}`;
        }
      },
    },
    {
      name: 'create_resume',
      description: 'Create a new blank resume.',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Optional title for the new resume' },
        },
      },
      execute: async (args: any) => {
        try {
          if (uid && createResumeAction) {
            const newId = await createResumeAction(args.title || 'Untitled Resume');
            return newId ? `Created new resume with ID: ${newId}` : 'Failed to create resume (limit reached?).';
          } else {
            store.dispatch(loadResumeData(defaultResume));
            store.dispatch(setGuestResumeCreated(true));
            return 'Created new local guest resume and loaded defaults.';
          }
        } catch (error: any) {
           return `Error creating resume: ${error.message}`;
        }
      },
    },
    {
      name: 'set_personal_info',
      description: 'Set personal details for the resume (e.g., name, title, email, phone).',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          title: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          location: { type: 'string' },
          website: { type: 'string' },
          linkedin: { type: 'string' },
          github: { type: 'string' },
          summary: { type: 'string' },
        },
      },
      execute: async (args: any) => {
        try {
          store.dispatch(setPersonal(args));
          return 'Successfully updated personal information.';
        } catch (error: any) {
          return `Error updating personal info: ${error.message}`;
        }
      },
    },
    {
      name: 'add_experience',
      description: 'Add a work experience entry to the resume.',
      inputSchema: {
        type: 'object',
        properties: {
          company: { type: 'string' },
          role: { type: 'string' },
          startDate: { type: 'string', description: 'Format: YYYY-MM' },
          endDate: { type: 'string', description: 'Format: YYYY-MM or "Present"' },
          current: { type: 'boolean' },
          location: { type: 'string' },
          description: { type: 'string' },
          technologies: {
             type: 'array',
             items: { type: 'string' }
          },
        },
        required: ['company', 'role', 'startDate'],
      },
      execute: async (args: any) => {
        try {
          const newId = `exp-${Date.now()}`;
          store.dispatch(
            addExperience({
              id: newId,
              company: args.company,
              role: args.role,
              startDate: args.startDate,
              endDate: args.endDate || '',
              current: args.current || false,
              location: args.location || '',
              description: args.description || '',
              technologies: args.technologies || [],
            })
          );
          return `Successfully added work experience. ID: ${newId}`;
        } catch (error: any) {
            return `Error adding work experience: ${error.message}`;
        }
      },
    },
    {
      name: 'add_education',
      description: 'Add an education entry to the resume.',
      inputSchema: {
        type: 'object',
        properties: {
          institution: { type: 'string' },
          degree: { type: 'string' },
          field: { type: 'string' },
          startDate: { type: 'string', description: 'Format: YYYY-MM' },
          endDate: { type: 'string', description: 'Format: YYYY-MM' },
          gpa: { type: 'string' },
          description: { type: 'string' },
        },
        required: ['institution', 'degree', 'field', 'startDate'],
      },
      execute: async (args: any) => {
        try {
          const newId = `edu-${Date.now()}`;
          store.dispatch(
            addEducation({
              id: newId,
              institution: args.institution,
              degree: args.degree,
              field: args.field,
              startDate: args.startDate,
              endDate: args.endDate || '',
              gpa: args.gpa || '',
              description: args.description || '',
            })
          );
          return `Successfully added education. ID: ${newId}`;
        } catch (error: any) {
            return `Error adding education: ${error.message}`;
        }
      },
    },
    {
      name: 'add_skill',
      description: 'Add a skill to the resume.',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          category: { type: 'string' },
          level: { type: 'number', minimum: 1, maximum: 5 },
        },
        required: ['name'],
      },
      execute: async (args: any) => {
        try {
          const newId = `skill-${Date.now()}`;
          store.dispatch(
            addSkill({
              id: newId,
              name: args.name,
              category: args.category || 'General',
              level: args.level || 3,
            })
          );
          return `Successfully added skill. ID: ${newId}`;
        } catch (error: any) {
            return `Error adding skill: ${error.message}`;
        }
      },
    },
    {
      name: 'add_project',
      description: 'Add a project to the resume.',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          technologies: {
             type: 'array',
             items: { type: 'string' }
          },
          liveUrl: { type: 'string' },
          githubUrl: { type: 'string' },
          featured: { type: 'boolean' },
        },
        required: ['name'],
      },
      execute: async (args: any) => {
        try {
          const newId = `proj-${Date.now()}`;
          store.dispatch(
            addProject({
              id: newId,
              name: args.name,
              description: args.description || '',
              technologies: args.technologies || [],
              liveUrl: args.liveUrl || '',
              githubUrl: args.githubUrl || '',
              featured: args.featured || false,
            })
          );
          return `Successfully added project. ID: ${newId}`;
        } catch (error: any) {
             return `Error adding project: ${error.message}`;
        }
      },
    },
    {
      name: 'get_resume',
      description: 'Get the current resume data as JSON string.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
         try {
             return JSON.stringify(store.getState().resume.data);
         } catch (error: any) {
             return `Error fetching resume data: ${error.message}`;
         }
      },
    },
    {
      name: 'delete_resume',
      description: 'Delete the current active resume and reset data.',
      inputSchema: {
        type: 'object',
        properties: {
            confirm: { type: 'boolean', description: 'Must be true to confirm deletion.'}
        },
        required: ['confirm']
      },
      execute: async (args: any) => {
        if (!args.confirm) {
            return 'Deletion cancelled. Please pass confirm: true to delete.';
        }
        try {
          if (uid && deleteResumeAction && activeResumeId) {
             await deleteResumeAction(activeResumeId, true);
             return 'Deleted active authenticated resume.';
          } else {
             store.dispatch(resetResume());
             store.dispatch({ type: 'resume/setGuestResumeCreated', payload: false });
             return 'Deleted local guest resume and reset to defaults.';
          }
        } catch (error: any) {
             return `Error deleting resume: ${error.message}`;
        }
      },
    },
  ];
};
