import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAIResumeModal } from '../useAIResumeModal';
import * as fileExtractionService from '../../services/fileExtractionService';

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

// We need to mock Redux dispatch and state for aiSlice
const mockDispatch = vi.fn();
vi.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: vi.fn((selector) => {
    // Mock the state returned by useSelector
    return selector({
      ai: {
        activeProviderId: 'test-provider',
        providers: [{ id: 'test-provider', label: 'Test AI' }],
        generateModalOpen: false,
        generateStatus: 'idle',
        generateError: null,
      },
      resume: {
        data: { experience: [], education: [] }
      }
    });
  }),
}));

describe('useAIResumeModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with correct default states', () => {
    const { result } = renderHook(() => useAIResumeModal());

    expect(result.current.isOpen).toBe(false);
    expect(result.current.isExtracting).toBe(false);
    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.extractedText).toBe('');
    expect(result.current.prompt).toBe('');
  });

  it('should handle file upload and text extraction successfully', async () => {
    const { result } = renderHook(() => useAIResumeModal());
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
    const { result } = renderHook(() => useAIResumeModal());
    const mockFile = new File(['dummy'], 'resume.pdf', { type: 'application/pdf' });

    (fileExtractionService.extractTextFromFile as any).mockRejectedValue(new Error('Extraction failed'));

    await act(async () => {
      await result.current.handleFileUpload(mockFile);
    });

    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.extractedText).toBe('');
    expect(result.current.isExtracting).toBe(false);
    expect(result.current.error).toBe('Failed to extract text from file. Please try again or paste your CV text directly.');
  });

  it('should handle file removal', () => {
    const { result } = renderHook(() => useAIResumeModal());
    
    act(() => {
      // Simulate setting a file first
      result.current.handleRemoveFile();
    });

    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.extractedText).toBe('');
  });
});
