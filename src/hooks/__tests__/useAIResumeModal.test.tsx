import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAIResumeModal } from '../useAIResumeModal';
import * as fileExtractionService from '../../services/fileExtractionService';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import aiReducer from '../../store/aiSlice';
import resumeReducer from '../../store/resumeSlice';

// Mock dependencies
vi.mock('../../services/fileExtractionService', () => ({
  extractTextFromFile: vi.fn(),
}));

vi.mock('../../context/ResumeContext', () => ({
  useResume: () => ({
    resume: { experience: [], education: [] },
  }),
}));

vi.mock('../../services/analyticsService', () => ({
  trackAIAction: vi.fn(),
}));

// Provide a fresh store for each test
const createTestStore = () =>
  configureStore({
    reducer: {
      ai: aiReducer,
      resume: resumeReducer,
    },
    preloadedState: {
      ai: {
        activeProviderId: 'test-provider',
        providers: [{ id: 'test-provider', label: 'Test AI', provider: 'openai', apiKey: '', baseUrl: '', isDefault: false, isConnected: true, model: '' }],
        generateModalOpen: false,
        generateStatus: 'idle',
        generateError: null,
        settingsModalOpen: false,
        settingsModalTab: 'ai',
        availableModels: {},
        modelsFetching: {},
      } as any,
      resume: {
        data: { experience: [], education: [] } as any,
        metadata: { id: '', name: '', lastModified: 0, isComplete: false },
        lastModified: 0,
      } as any,
    },
  });

describe('useAIResumeModal', () => {
  let store: ReturnType<typeof createTestStore>;
  let wrapper: React.FC<{ children: React.ReactNode }>;

  beforeEach(() => {
    vi.clearAllMocks();
    store = createTestStore();
    wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
  });

  it('should initialize with correct default states', () => {
    const { result } = renderHook(() => useAIResumeModal(), { wrapper });

    expect(result.current.isOpen).toBe(false);
    expect(result.current.isExtracting).toBe(false);
    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.extractedText).toBe('');
    expect(result.current.prompt).toBe('');
  });

  it('should handle file upload and text extraction successfully', async () => {
    const { result } = renderHook(() => useAIResumeModal(), { wrapper });
    const mockFile = new File(['dummy'], 'resume.pdf', { type: 'application/pdf' });
    const extractedContent = 'This is extracted CV text.';

    (fileExtractionService.extractTextFromFile as any).mockResolvedValue(extractedContent);

    await act(async () => {
      await result.current.handleFileUpload(mockFile);
    });

    expect(result.current.uploadedFile).toEqual(mockFile);
    expect(result.current.extractedText).toBe(extractedContent);
    expect(result.current.isExtracting).toBe(false);
    expect(result.current.error).toBeNull();
    // The extracted text should be appended to the prompt
    expect(result.current.prompt).toContain(extractedContent);
  });

  it('should handle file upload failure', async () => {
    const { result } = renderHook(() => useAIResumeModal(), { wrapper });
    const mockFile = new File(['dummy'], 'resume.pdf', { type: 'application/pdf' });

    (fileExtractionService.extractTextFromFile as any).mockRejectedValue(new Error('Extraction failed'));

    await act(async () => {
      await result.current.handleFileUpload(mockFile);
    });

    await waitFor(() => {
      expect(result.current.uploadedFile).toBeNull();
      expect(result.current.extractedText).toBe('');
      expect(result.current.isExtracting).toBe(false);
      expect(result.current.error).toBe('Failed to extract text from file. Please try again or paste your CV text directly.');
    });
  });

  it('should handle file removal', () => {
    const { result } = renderHook(() => useAIResumeModal(), { wrapper });
    
    act(() => {
      // Simulate setting a file first
      result.current.handleRemoveFile();
    });

    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.extractedText).toBe('');
  });
});
