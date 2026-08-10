// Libraries are lazily imported within their respective extraction functions
// to reduce the initial bundle size.

/**
 * Extracts text from a PDF file using pdfjs-dist.
 */
async function extractTextFromPdf(file: File): Promise<string> {
  // Dynamically import pdfjs-dist
  const pdfjsLib = await import('pdfjs-dist');
  
  // Configure PDF.js worker on demand
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    fullText += pageText + '\n';
  }
  
  return fullText.trim();
}

/**
 * Extracts text from an Image file using Tesseract.js.
 */
async function extractTextFromImage(file: File): Promise<string> {
  // Dynamically import tesseract.js
  const Tesseract = (await import('tesseract.js')).default;
  const result = await Tesseract.recognize(file, 'eng');
  return result.data.text.trim();
}

/**
 * Extracts text from a Word document (.docx) using mammoth.
 */
async function extractTextFromDocx(file: File): Promise<string> {
  // Dynamically import mammoth
  const mammoth = await import('mammoth');
  
  const arrayBuffer = await file.arrayBuffer();
  // Depending on build system, extractRawText might be on .default or directly on mammoth
  const extractFn = mammoth.extractRawText || (mammoth as any).default.extractRawText;
  const result = await extractFn({ arrayBuffer });
  return result.value.trim();
}

/**
 * Main entry point for extracting text from a user-uploaded CV file.
 * Supports PDF, DOCX, and Images (via OCR).
 */
export async function extractTextFromFile(file: File): Promise<string> {
  if (file.type === 'application/pdf') {
    return extractTextFromPdf(file);
  } else if (
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
    file.name.endsWith('.docx')
  ) {
    return extractTextFromDocx(file);
  } else if (file.type.startsWith('image/')) {
    return extractTextFromImage(file);
  } else {
    throw new Error('Unsupported file type. Please upload a PDF, DOCX, or an Image (JPG/PNG).');
  }
}
