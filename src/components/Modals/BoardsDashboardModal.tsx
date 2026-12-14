import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FolderOpen, Plus, Search, Trash2, X } from 'lucide-react';
import { BoardRecord } from '../../services/boardRegistry';
import { ThemeMode } from '../../types/whiteboard';

interface BoardsDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  boards: BoardRecord[];
  currentBoardId: string;
  onSelectBoard: (boardId: string) => void;
  onDeleteBoard: (boardId: string) => void;
  onNewBoard: () => void;
  theme: ThemeMode;
}

export const BoardsDashboardModal: React.FC<BoardsDashboardModalProps> = ({
  isOpen,
  onClose,
  boards,
  currentBoardId,
  onSelectBoard,
  onDeleteBoard,
  onNewBoard,
  theme,
}) => {
  const [query, setQuery] = useState('');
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

  const filtered = boards.filter((b) =>
    b.name.toLowerCase().includes(query.trim().toLowerCase()) ||
    b.id.toLowerCase().includes(query.trim().toLowerCase())
  );

  const formatDate = (ts: number) =>
    new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(
      new Date(ts)
    );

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
        aria-labelledby="boards-dashboard-title"
        className={`w-full max-w-xl max-h-[85vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div
          className={`flex items-center justify-between px-5 py-4 border-b ${
            isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-100 bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-indigo-500" aria-hidden="true" />
            <h2 id="boards-dashboard-title" className="text-base font-bold">
              My Local Boards
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onNewBoard();
                onClose();
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" /> New Board
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close boards dashboard"
              className={`p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4 border-b border-slate-800/40">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              name="boardSearch"
              autoComplete="off"
              aria-label="Search local boards"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search boards by name or ID…"
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-400'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-500'
              }`}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-2">
          {filtered.length === 0 ? (
            <p className={`text-xs text-center py-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              No matching boards found in this browser.
            </p>
          ) : (
            filtered.map((board) => {
              const isCurrent = board.id === currentBoardId;
              return (
                <div
                  key={board.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                    isCurrent
                      ? 'border-indigo-500/60 bg-indigo-500/10'
                      : isDark
                      ? 'border-slate-800 bg-slate-950/50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold truncate">{board.name || 'New Whiteboard'}</span>
                      {isCurrent && (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          Current
                        </span>
                      )}
                    </div>
                    <p className={`text-[11px] mt-0.5 tabular-nums ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {board.elementCount} {board.elementCount === 1 ? 'item' : 'items'} · {formatDate(board.updatedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectBoard(board.id);
                          onClose();
                        }}
                        className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        Open
                      </button>
                    )}
                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() => onDeleteBoard(board.id)}
                        aria-label={`Remove ${board.name} from list`}
                        className={`p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                          isDark ? 'text-slate-400 hover:text-red-400 hover:bg-slate-800' : 'text-slate-500 hover:text-red-600 hover:bg-slate-200'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
