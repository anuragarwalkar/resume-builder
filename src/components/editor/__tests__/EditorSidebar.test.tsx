import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { EditorSidebar } from '../EditorSidebar';

// Mock child editors to avoid deep rendering complexities
vi.mock('../PersonalEditor', () => ({ PersonalEditor: () => <div data-testid="personal-editor" /> }));
vi.mock('../ExperienceEditor', () => ({ ExperienceEditor: () => <div data-testid="experience-editor" /> }));
vi.mock('../EducationEditor', () => ({ EducationEditor: () => <div data-testid="education-editor" /> }));
vi.mock('../SkillsEditor', () => ({ SkillsEditor: () => <div data-testid="skills-editor" /> }));
vi.mock('../ProjectsEditor', () => ({ ProjectsEditor: () => <div data-testid="projects-editor" /> }));
vi.mock('../CertificationsEditor', () => ({ CertificationsEditor: () => <div data-testid="certifications-editor" /> }));
vi.mock('../CustomSectionsEditor', () => ({ CustomSectionsEditor: () => <div data-testid="custom-sections-editor" /> }));
vi.mock('../DesignEditor', () => ({ DesignEditor: () => <div data-testid="design-editor" /> }));

describe('EditorSidebar', () => {
  it('renders sidebar and defaults to personal info section', () => {
    renderWithProviders(<EditorSidebar panelWidth={300} />);
    
    // Check nav items
    expect(screen.getByTitle('Personal Info')).toBeDefined();
    expect(screen.getByTitle('Experience')).toBeDefined();
    
    // Ensure PersonalEditor is rendered
    expect(screen.getByTestId('personal-editor')).toBeDefined();
  });

  it('switches sections when nav buttons are clicked', () => {
    renderWithProviders(<EditorSidebar panelWidth={300} />);
    
    // Click experience
    fireEvent.click(screen.getByTitle('Experience'));
    expect(screen.getByTestId('experience-editor')).toBeDefined();
    
    // Click design
    fireEvent.click(screen.getByTitle('Design'));
    expect(screen.getByTestId('design-editor')).toBeDefined();
  });
});
