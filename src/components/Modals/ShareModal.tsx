import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Eye, Pencil, Share2, X } from 'lucide-react';
import { ThemeMode } from '../../types/whiteboard';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
  theme: ThemeMode;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, boardId, theme }) => {
  const [copiedMode, setCopiedMode] = useState<'edit' | 'view' | null>(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const editUrl = `${baseUrl}?board=${encodeURIComponent(boardId)}`;
  const viewUrl = `${editUrl}&mode=view`;

  const copyLink = (url: string, mode: 'edit' | 'view') => {
    navigator.clipboard.writeText(url);
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(null), 2000);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl overscroll-contain ${
          isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-indigo-500" aria-hidden="true" />
            <h2 id="share-modal-title" className="text-base font-bold">
              Share Board
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className={`p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className={`text-xs leading-relaxed mb-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Boards save locally in IndexedDB and sync live with anyone holding the link.
        </p>

        <div className="space-y-3">
          <div className={`rounded-xl border p-3.5 ${isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4 text-indigo-400" aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold">Can Edit</div>
                  <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Draw, move, comment, and collaborate live
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyLink(editUrl, 'edit')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {copiedMode === 'edit' ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" /> Copy Link
                  </>
                )}
              </button>
            </div>
          </div>

          <div className={`rounded-xl border p-3.5 ${isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold">View-Only</div>
                  <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Pan, zoom, and follow live without editing
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyLink(viewUrl, 'view')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isDark
                    ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                    : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-800'
                }`}
              >
                {copiedMode === 'view' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" /> Copy Link
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
