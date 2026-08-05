import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { PersonalEditor } from '../PersonalEditor';

describe('PersonalEditor', () => {
  it('renders input fields with initial state', () => {
    const initialState = {
      resume: {
        data: {
          personal: {
            name: 'Jane Doe',
            title: 'Developer',
            email: 'jane@test.com',
            phone: '123',
            location: 'NY',
            website: '',
            linkedin: '',
            github: '',
            summary: ''
          }
        }
      }
    };
    renderWithProviders(<PersonalEditor />, { preloadedState: initialState as any });
    
    expect(screen.getByDisplayValue('Jane Doe')).toBeDefined();
    expect(screen.getByDisplayValue('Developer')).toBeDefined();
    expect(screen.getByDisplayValue('jane@test.com')).toBeDefined();
    expect(screen.getByDisplayValue('123')).toBeDefined();
    expect(screen.getByDisplayValue('NY')).toBeDefined();
  });

  it('dispatches setPersonal on change', () => {
    const { store } = renderWithProviders(<PersonalEditor />);
    
    const nameInput = screen.getByLabelText(/Full Name/i);
    fireEvent.change(nameInput, { target: { value: 'New Name' } });
    
    const state = store.getState();
    expect(state.resume.data.personal.name).toBe('New Name');
  });
});
