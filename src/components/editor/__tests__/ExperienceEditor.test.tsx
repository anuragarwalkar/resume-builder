import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { ExperienceEditor } from '../ExperienceEditor';

describe('ExperienceEditor', () => {
  it('renders experience list and allows adding new', () => {
    const initialState = {
      resume: {
        data: {
          experience: [
            {
              id: '1',
              company: 'Test Company',
              role: 'Test Role',
              startDate: '2023-01',
              endDate: '',
              current: true,
              location: '',
              description: '',
              technologies: []
            }
          ]
        }
      }
    };
    
    const { store } = renderWithProviders(<ExperienceEditor />, { preloadedState: initialState as any });
    
    // Default one is visible
    expect(screen.getByText('Test Role @ Test Company')).toBeDefined();

    // Add new
    const addButton = screen.getByText('Add Experience');
    fireEvent.click(addButton);

    const state = store.getState();
    expect(state.resume.data.experience.length).toBe(2);
    
    // The newly added item has 'New Role' text by default since company and role are empty
    expect(screen.getByText('New Role')).toBeDefined();
  });

  it('allows editing an experience', () => {
    const initialState = {
      resume: {
        data: {
          experience: [
            {
              id: '1',
              company: 'Test Company',
              role: 'Test Role',
              startDate: '2023-01',
              endDate: '',
              current: true,
              location: '',
              description: '',
              technologies: []
            }
          ]
        }
      }
    };
    const { store } = renderWithProviders(<ExperienceEditor />, { preloadedState: initialState as any });
    
    const companyInput = screen.getByDisplayValue('Test Company');
    fireEvent.change(companyInput, { target: { value: 'New Company' } });

    const state = store.getState();
    expect(state.resume.data.experience[0].company).toBe('New Company');
  });

  it('allows deleting an experience', () => {
    const initialState = {
      resume: {
        data: {
          experience: [
            {
              id: '1',
              company: 'Test Company',
              role: 'Test Role',
              startDate: '2023-01',
              endDate: '',
              current: true,
              location: '',
              description: '',
              technologies: []
            }
          ]
        }
      }
    };
    const { store } = renderWithProviders(<ExperienceEditor />, { preloadedState: initialState as any });
    
    const removeButton = screen.getByText('Remove');
    fireEvent.click(removeButton);

    const state = store.getState();
    expect(state.resume.data.experience.length).toBe(0);
  });
});
