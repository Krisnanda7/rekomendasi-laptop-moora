import { useEffect, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';

interface CsvModalProps {
  open: boolean;
  csvText: string;
  onClose: () => void;
}

export function CsvModal({ open, csvText, onClose }: CsvModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(csvText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = csvText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'peringkat-laptop-moora.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-primary/40 flex items-center justify-center p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
          <h3
            id="csv-modal-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            Pratinjau Data CSV — Peringkat MOORA
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau CSV"
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer shrink-0"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <pre className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface overflow-x-auto max-h-72">
          {csvText}
        </pre>

        <div className="flex flex-wrap items-center justify-end gap-gutter-sm">
          {copied && (
            <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-secondary mr-auto">
              <Check className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              Disalin ke clipboard.
            </span>
          )}

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
          >
            <Download className="w-4 h-4 text-light-on-surface-variant" strokeWidth={2} aria-hidden="true" />
            <span>Unduh .csv</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
          >
            <Copy className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>Salin CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
