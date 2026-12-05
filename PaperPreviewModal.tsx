import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { downloadPdf } from '../lib/download';
import type { ExamPaper } from '../types';

interface PaperPreviewModalProps {
  paper: ExamPaper;
  onClose: () => void;
}

export default function PaperPreviewModal({ paper, onClose }: PaperPreviewModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/70 p-4 animate-fade-in" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Preview of ${paper.title}`}
        className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-5 py-4">
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-gray-900">{paper.title}</h3>
            <p className="text-sm text-gray-500">{paper.exam_type.replace('_', ' ')} · {paper.year}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => void downloadPdf(paper.file_url, paper.file_name)}
              className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
            >
              <Download className="h-4 w-4" /> Download
            </button>
            <button
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <iframe title={paper.title} src={paper.file_url} className="w-full flex-1 bg-gray-100" />
      </div>
    </div>
  );
}
