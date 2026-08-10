import { describe, it, expect, vi, beforeEach } from 'vitest';
import { extractTextFromFile } from '../fileExtractionService';

// Mock dependencies
vi.mock('pdfjs-dist', () => ({
  getDocument: vi.fn(),
  GlobalWorkerOptions: { workerSrc: '' },
  version: 'mock-version',
}));

vi.mock('tesseract.js', () => ({
  default: {
    recognize: vi.fn(),
  }
}));

vi.mock('mammoth', () => ({
  extractRawText: vi.fn(),
  default: { extractRawText: vi.fn() },
}));

describe('fileExtractionService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should throw an error for unsupported file types', async () => {
    const file = new File(['mock content'], 'test.txt', { type: 'text/plain' });
    await expect(extractTextFromFile(file)).rejects.toThrow('Unsupported file type');
  });

  it('should process PDF files correctly', async () => {
    // Dynamic imports mean we need to mock the resolved module during runtime
    const pdfjsLib = await import('pdfjs-dist');
    const mockPdf = {
      numPages: 1,
      getPage: vi.fn().mockResolvedValue({
        getTextContent: vi.fn().mockResolvedValue({
          items: [{ str: 'Hello PDF' }, { str: 'Text' }],
        }),
      }),
    };
    (pdfjsLib.getDocument as any).mockReturnValue({ promise: Promise.resolve(mockPdf) });

    const file = new File(['mock pdf'], 'test.pdf', { type: 'application/pdf' });
    const text = await extractTextFromFile(file);

    expect(text).toBe('Hello PDF Text');
    expect(pdfjsLib.getDocument).toHaveBeenCalled();
  });

  it('should process Images correctly via OCR', async () => {
    const Tesseract = (await import('tesseract.js')).default;
    (Tesseract.recognize as any).mockResolvedValue({
      data: { text: 'Hello Image Text' },
    });

    const file = new File(['mock image'], 'test.png', { type: 'image/png' });
    const text = await extractTextFromFile(file);

    expect(text).toBe('Hello Image Text');
    expect(Tesseract.recognize).toHaveBeenCalledWith(file, 'eng');
  });

  it('should process DOCX files correctly', async () => {
    const mammoth = await import('mammoth');
    (mammoth.extractRawText as any).mockResolvedValue({ value: 'Hello DOCX Text' });

    const file = new File(['mock docx'], 'test.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    
    // We need to mock arrayBuffer for the File object in our test environment
    file.arrayBuffer = vi.fn().mockResolvedValue(new ArrayBuffer(8));
    
    const text = await extractTextFromFile(file);

    expect(text).toBe('Hello DOCX Text');
    expect(mammoth.extractRawText).toHaveBeenCalled();
  });
});
