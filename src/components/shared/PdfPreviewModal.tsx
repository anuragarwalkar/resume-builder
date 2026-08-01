import { useEffect } from 'react';
import { X, Download, ExternalLink } from 'lucide-react';

interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string | null;
  filename: string;
}

export function PdfPreviewModal({ isOpen, onClose, pdfUrl, filename }: PdfPreviewModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !pdfUrl) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenInNewTab = () => {
    window.open(pdfUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-0 md:p-4 sm:p-6 md:p-8 animate-in fade-in duration-200">
      <div className="bg-[var(--panel-bg)] md:border border-[var(--border-color)] rounded-none md:rounded-xl shadow-2xl flex flex-col w-full max-w-5xl h-full max-h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-color)] bg-[var(--editor-bg)] shrink-0">
          <h3 className="font-semibold text-[var(--text-primary)]">PDF Preview</h3>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenInNewTab}
              title="Open in new tab"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] rounded-lg transition-colors cursor-pointer"
            >
              <ExternalLink size={16} />
            </button>
            <button
              onClick={handleDownload}
              title="Download PDF"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] rounded-lg transition-colors cursor-pointer"
            >
              <Download size={16} />
            </button>
            <div className="w-px h-5 bg-[var(--border-color)] mx-1" />
            <button
              onClick={onClose}
              title="Close"
              className="p-1.5 text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 bg-gray-500/10 relative">
          <iframe
            src={`${pdfUrl}#toolbar=0`}
            className="w-full h-full border-none bg-transparent"
            title="PDF Preview"
          />
        </div>
      </div>
    </div>
  );
}
