import { describe, it, expect } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { DesignEditor } from '../DesignEditor';

describe('DesignEditor', () => {
  it('renders all design sections', () => {
    renderWithProviders(<DesignEditor />);
    
    expect(screen.getByText('Template')).toBeDefined();
    expect(screen.getByText('Accent Color')).toBeDefined();
    expect(screen.getByText('Font Family')).toBeDefined();
    expect(screen.getByText('Font Size')).toBeDefined();
    expect(screen.getByText('Skills Layout')).toBeDefined();
    expect(screen.getByText('Layout')).toBeDefined();
    expect(screen.getByText('Features')).toBeDefined();
  });

  it('dispatches resetResume on button click', async () => {
    const { store } = renderWithProviders(<DesignEditor />);
    const resetButton = screen.getByText('Reset to Default');
    
    act(() => {
      store.dispatch({ type: 'resume/setThemeColor', payload: '#ffffff' });
    });
    
    await act(async () => {
      fireEvent.click(resetButton);
    });
    const state = store.getState();
    // Default color is usually #6366f1 or similar, but definitely not #ffffff
    expect(state.resume.data.themeColor).not.toBe('#ffffff');
  });
});
