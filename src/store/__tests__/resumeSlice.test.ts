import { describe, it, expect } from 'vitest';
import resumeReducer, {
  setPersonal,
  addExperience,
  updateExperience,
  deleteExperience,
  setThemeColor,
  setTemplate,
  toggleSectionVisibility,
  resetResume,
} from '../resumeSlice';
import { defaultResume } from '../../data/defaultResume';

describe('resumeSlice', () => {
  const initialState = {
    data: defaultResume,
    dataLoading: true,
    saveStatus: 'idle' as const,
    saveError: null,
    isOffline: false,
    hasUnsyncedChanges: false,
    isGuestResumeCreated: false,
  };

  it('should handle initial state', () => {
    expect(resumeReducer(undefined, { type: 'unknown' })).toEqual({
      ...initialState,
      isOffline: !navigator.onLine, // This depends on test env
    });
  });

  it('should handle setPersonal', () => {
    const actual = resumeReducer(initialState, setPersonal({ name: 'Jane Doe' }));
    expect(actual.data.personal.name).toBe('Jane Doe');
    // Ensure other fields are preserved
    expect(actual.data.personal.email).toBe(defaultResume.personal.email);
  });

  it('should handle addExperience', () => {
    const newExp = { id: 'exp1', company: 'Acme Corp', role: 'Dev', startDate: '2020', endDate: '2021', current: false, location: '', description: '', highlights: [], technologies: [] };
    const actual = resumeReducer(initialState, addExperience(newExp));
    expect(actual.data.experience.length).toBe(1);
    expect(actual.data.experience[0]).toEqual(newExp);
  });

  it('should handle updateExperience', () => {
    const exp = { id: 'exp1', company: 'Acme Corp', role: 'Dev', startDate: '2020', endDate: '2021', current: false, location: '', description: '', highlights: [], technologies: [] };
    let state = resumeReducer(initialState, addExperience(exp));
    state = resumeReducer(state, updateExperience({ ...exp, role: 'Senior Dev' }));
    expect(state.data.experience[0].role).toBe('Senior Dev');
  });

  it('should handle deleteExperience', () => {
    const exp = { id: 'exp1', company: 'Acme Corp', role: 'Dev', startDate: '2020', endDate: '2021', current: false, location: '', description: '', highlights: [], technologies: [] };
    let state = resumeReducer(initialState, addExperience(exp));
    state = resumeReducer(state, deleteExperience('exp1'));
    expect(state.data.experience.length).toBe(0);
  });

  it('should handle setThemeColor', () => {
    const actual = resumeReducer(initialState, setThemeColor('#ff0000'));
    expect(actual.data.themeColor).toBe('#ff0000');
  });

  it('should handle setTemplate', () => {
    const actual = resumeReducer(initialState, setTemplate('classic'));
    expect(actual.data.template).toBe('classic');
  });

  it('should handle resetResume', () => {
    const modifiedState = resumeReducer(initialState, setPersonal({ name: 'Test' }));
    const actual = resumeReducer(modifiedState, resetResume());
    expect(actual.data).toEqual(defaultResume);
  });

  it('should handle toggleSectionVisibility', () => {
    // Requires a template to be set up in layoutConfig
    let state = resumeReducer(initialState, setTemplate('modern'));
    // initially not hidden
    state = resumeReducer(state, toggleSectionVisibility('summary'));
    expect(state.data.layoutConfig?.hiddenSections).toContain('summary');
    
    // toggle back
    state = resumeReducer(state, toggleSectionVisibility('summary'));
    expect(state.data.layoutConfig?.hiddenSections).not.toContain('summary');
  });
});
