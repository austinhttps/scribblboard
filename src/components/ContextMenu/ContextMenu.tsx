import React, { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Scissors,
  ClipboardPaste,
  Trash2,
  Layers,
  ArrowUpToLine,
  ArrowDownToLine,
  ArrowUp,
  ArrowDown,
  StickyNote,
  Type,
  Square,
  Circle,
  ArrowUpRight,
  Minus,
  Image as ImageIcon,
  ZoomIn,
  CheckSquare,
  Download,
  Edit3,
  MessageSquare,
  Lock,
  Unlock,
  Group,
  Ungroup,
} from 'lucide-react';
import { CanvasElement, StickyColor, ThemeMode } from '../../types/whiteboard';

export interface ContextMenuProps {
  x: number;
  y: number;
  canvasPoint: { x: number; y: number };
  targetElement: CanvasElement | null;
  selectedElements: CanvasElement[];
  onClose: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onToggleLock?: () => void;
  onGroup?: () => void;
  onUngroup?: () => void;
  onExportFrame?: (frameId: string) => void;
  onEditItem?: () => void;
  onChangeColor?: (color: string) => void;
  onAddSticky: (point: { x: number; y: number }, color?: StickyColor) => void;
  onAddText: (point: { x: number; y: number }) => void;
  onAddShape: (type: 'rect' | 'circle' | 'arrow' | 'line', point: { x: number; y: number }) => void;
  onSelectAll: () => void;
  onResetZoom: () => void;
  onExportViewport: () => void;
  onUploadImage: () => void;
  onCopy: () => void;
  onCut: () => void;
  onPaste: (point: { x: number; y: number }) => void;
  hasClipboard: boolean;
  theme?: ThemeMode;
  onToggleReaction?: (elementId: string, emoji: string) => void;
  onOpenComments?: (elementId: string) => void;
}

const STICKY_QUICK_COLORS: { id: StickyColor; bg: string }[] = [
  { id: 'yellow', bg: '#fef08a' },
  { id: 'pink', bg: '#fbcfe8' },
  { id: 'blue', bg: '#bae6fd' },
  { id: 'green', bg: '#bbf7d0' },
  { id: 'purple', bg: '#e9d5ff' },
  { id: 'orange', bg: '#fed7aa' },
];

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  canvasPoint,
  targetElement,
  selectedElements,
  onClose,
  onDuplicate,
  onDelete,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
  onToggleLock,
  onGroup,
  onUngroup,
  onExportFrame,
  onEditItem,
  onChangeColor,
  onAddSticky,
  onAddText,
  onAddShape,
  onSelectAll,
  onResetZoom,
  onExportViewport,
  onUploadImage,
  onCopy,
  onCut,
  onPaste,
  hasClipboard,
  theme = 'dark',
  onToggleReaction,
  onOpenComments,
}) => {
  const isDark = theme === 'dark';
  const menuRef = useRef<HTMLDivElement>(null);
  const [adjustedPos, setAdjustedPos] = useState<{ top: number; left: number }>({ top: y, left: x });

  // Determine active elements target for context operations
  const targetItems = selectedElements.length > 0
    ? selectedElements
    : (targetElement ? [targetElement] : []);
  const isAllLocked = targetItems.length > 0 && targetItems.every((el) => el.locked);
  const canGroup = targetItems.length >= 2;
  const hasGroup = targetItems.some((el) => !!el.groupId);

  // Auto-fit within window boundaries
  useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const padding = 12;
      let left = x;
      let top = y;

      if (left + rect.width > window.innerWidth - padding) {
        left = window.innerWidth - rect.width - padding;
      }
      if (left < padding) {
        left = padding;
      }

      if (top + rect.height > window.innerHeight - padding) {
        top = window.innerHeight - rect.height - padding;
      }
      if (top < padding) {
        top = padding;
      }

      setAdjustedPos({ top, left });
    }
  }, [x, y]);

  // Close on outside click or escape
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const hasTarget = targetElement !== null || selectedElements.length > 0;
  const isEditableText = targetElement?.type === 'sticky' || targetElement?.type === 'text';

  const itemClass = isDark
    ? 'hover:bg-slate-800 text-slate-300 hover:text-white'
    : 'hover:bg-slate-100 text-slate-700 hover:text-slate-900';
  const kbdClass = isDark
    ? 'text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded'
    : 'text-[10px] text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded';
  const dividerClass = isDark ? 'w-full h-[1px] bg-slate-800 my-1' : 'w-full h-[1px] bg-slate-200 my-1';

  return (
    <div
      ref={menuRef}
      role="menu"
      style={{ top: `${adjustedPos.top}px`, left: `${adjustedPos.left}px` }}
      className={`fixed z-50 min-w-[220px] max-h-[85vh] overflow-y-auto overscroll-contain backdrop-blur-xl border rounded-2xl shadow-2xl p-1.5 text-xs font-medium animate-in fade-in zoom-in-95 duration-100 select-none ${
        isDark
          ? 'bg-slate-900/95 border-slate-700/80 text-slate-200'
          : 'bg-white/95 border-slate-200 text-slate-800'
      }`}
    >
      {hasTarget ? (
        /* Element Selected Menu */
        <div className="flex flex-col gap-0.5">
          {/* Header indicator */}
          <div className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider flex items-center justify-between border-b pb-1.5 mb-1 ${
            isDark ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-200'
          }`}>
            <span>
              {selectedElements.length > 1
                ? `${selectedElements.length} Objects Selected`
                : `${targetElement?.type?.toUpperCase() || 'Object'} Selected`}
            </span>
          </div>

          {/* Quick Reaction Strip */}
          {targetElement && onToggleReaction && (
            <div className={`px-2 py-1 flex items-center justify-between border-b pb-1.5 mb-1 ${
              isDark ? 'border-slate-800' : 'border-slate-200'
            }`}>
              {['👍', '❤️', '🔥', '🚀', '🎉', '👀', '💡'].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  aria-label={`React with ${emoji}`}
                  onClick={() => {
                    onToggleReaction(targetElement.id, emoji);
                    onClose();
                  }}
                  className={`w-7 h-7 flex items-center justify-center text-sm rounded-lg hover:scale-125 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {/* Comments action */}
          {targetElement && onOpenComments && (
            <button
              type="button"
              onClick={() => {
                onOpenComments(targetElement.id);
                onClose();
              }}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
            >
              <span className="flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" /> Comments & Discussion
              </span>
            </button>
          )}

          {/* Edit in place if Text/Sticky */}
          {isEditableText && onEditItem && (
            <button
              type="button"
              onClick={() => {
                onEditItem();
                onClose();
              }}
              className="flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl hover:bg-indigo-600 hover:text-white transition-colors group"
            >
              <span className="flex items-center gap-2">
                <Edit3 className="w-3.5 h-3.5 text-indigo-400 group-hover:text-white" aria-hidden="true" /> Edit Content
              </span>
              <kbd className={`text-[10px] px-1.5 py-0.5 rounded group-hover:text-white group-hover:bg-indigo-700 ${
                isDark ? 'text-slate-400 bg-slate-800/80' : 'text-slate-600 bg-slate-100'
              }`}>
                Dbl Click
              </kbd>
            </button>
          )}

          {/* Quick Color Swatches for Sticky Notes */}
          {targetElement?.type === 'sticky' && onChangeColor && (
            <div className={`px-2.5 py-1.5 flex items-center justify-between border-b my-0.5 ${
              isDark ? 'border-slate-800/80' : 'border-slate-200'
            }`}>
              <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Note Color:</span>
              <div className="flex items-center gap-1.5">
                {STICKY_QUICK_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`Change note color to ${c.id}`}
                    title={c.id}
                    onClick={() => {
                      onChangeColor(c.id);
                      onClose();
                    }}
                    className={`w-6 h-6 rounded-full border hover:scale-110 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      isDark ? 'border-slate-600' : 'border-slate-300'
                    }`}
                    style={{ backgroundColor: c.bg }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Grouping Actions */}
          {canGroup && onGroup && !isAllLocked && (
            <button
              type="button"
              onClick={() => {
                onGroup();
                onClose();
              }}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
            >
              <span className="flex items-center gap-2">
                <Group className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" /> Group Selection
              </span>
              <kbd className={kbdClass}>Ctrl+G</kbd>
            </button>
          )}

          {hasGroup && onUngroup && !isAllLocked && (
            <button
              type="button"
              onClick={() => {
                onUngroup();
                onClose();
              }}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
            >
              <span className="flex items-center gap-2">
                <Ungroup className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" /> Ungroup Selection
              </span>
              <kbd className={kbdClass}>Ctrl+Shift+G</kbd>
            </button>
          )}

          {/* Lock / Unlock Action */}
          {onToggleLock && (
            <button
              type="button"
              onClick={() => {
                onToggleLock();
                onClose();
              }}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
            >
              <span className="flex items-center gap-2">
                {isAllLocked ? (
                  <Unlock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                )}
                <span>{isAllLocked ? 'Unlock Selection' : 'Lock Selection'}</span>
              </span>
              <kbd className={kbdClass}>Ctrl+L</kbd>
            </button>
          )}

          <div className={dividerClass} />

          {/* Clipboard Actions */}
          <button
            type="button"
            onClick={() => {
              onCopy();
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <Copy className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Copy
            </span>
            <kbd className={kbdClass}>Ctrl+C</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isAllLocked) {
                onCut();
                onClose();
              }
            }}
            disabled={isAllLocked}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${
              isAllLocked
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : itemClass
            }`}
          >
            <span className="flex items-center gap-2">
              <Scissors className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Cut
            </span>
            <kbd className={kbdClass}>Ctrl+X</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isAllLocked) {
                onDuplicate();
                onClose();
              }
            }}
            disabled={isAllLocked}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${
              isAllLocked
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : itemClass
            }`}
          >
            <span className="flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" /> Duplicate
            </span>
            <kbd className={kbdClass}>Ctrl+D</kbd>
          </button>

          <div className={dividerClass} />

          {/* Layer Order */}
          <div className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Layer Order
          </div>

          <button
            type="button"
            onClick={() => {
              if (!isAllLocked) {
                onBringToFront();
                onClose();
              }
            }}
            disabled={isAllLocked}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${
              isAllLocked
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : itemClass
            }`}
          >
            <span className="flex items-center gap-2">
              <ArrowUpToLine className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Bring to Front
            </span>
            <kbd className={kbdClass}>Ctrl+]</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isAllLocked) {
                onBringForward();
                onClose();
              }
            }}
            disabled={isAllLocked}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${
              isAllLocked
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : itemClass
            }`}
          >
            <span className="flex items-center gap-2">
              <ArrowUp className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Bring Forward
            </span>
            <kbd className={kbdClass}>]</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isAllLocked) {
                onSendBackward();
                onClose();
              }
            }}
            disabled={isAllLocked}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${
              isAllLocked
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : itemClass
            }`}
          >
            <span className="flex items-center gap-2">
              <ArrowDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Send Backward
            </span>
            <kbd className={kbdClass}>[</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isAllLocked) {
                onSendToBack();
                onClose();
              }
            }}
            disabled={isAllLocked}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${
              isAllLocked
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : itemClass
            }`}
          >
            <span className="flex items-center gap-2">
              <ArrowDownToLine className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Send to Back
            </span>
            <kbd className={kbdClass}>Ctrl+[</kbd>
          </button>

          <div className={dividerClass} />

          {/* Frame Export Action */}
          {targetElement?.type === 'frame' && onExportFrame && (
            <button
              type="button"
              onClick={() => {
                onExportFrame(targetElement.id);
                onClose();
              }}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
            >
              <span className="flex items-center gap-2">
                <Download className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" /> Export Frame as Image
              </span>
            </button>
          )}

          {/* Delete */}
          <button
            type="button"
            onClick={() => {
              if (!isAllLocked) {
                onDelete();
                onClose();
              }
            }}
            disabled={isAllLocked}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${
              isAllLocked
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : isDark
                ? 'hover:bg-red-950/50 text-red-400 hover:text-red-300'
                : 'hover:bg-red-50 text-red-600 hover:text-red-700'
            }`}
          >
            <span className="flex items-center gap-2">
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
            </span>
            <kbd className={`text-[10px] px-1.5 py-0.5 rounded ${
              isDark ? 'text-red-400/80 bg-red-950/60' : 'text-red-600 bg-red-50'
            }`}>Del</kbd>
          </button>
        </div>
      ) : (
        /* Empty Canvas Context Menu */
        <div className="flex flex-col gap-0.5">
          <div className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border-b pb-1.5 mb-1 ${
            isDark ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-200'
          }`}>
            Quick Insert
          </div>

          {/* Paste */}
          {hasClipboard && (
            <button
              type="button"
              onClick={() => {
                onPaste(canvasPoint);
                onClose();
              }}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl hover:bg-indigo-600 hover:text-white transition-colors ${
                isDark ? 'text-slate-200' : 'text-slate-800'
              }`}
            >
              <span className="flex items-center gap-2">
                <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" /> Paste Here
              </span>
              <kbd className={kbdClass}>Ctrl+V</kbd>
            </button>
          )}

          {/* Quick Insert Items */}
          <button
            type="button"
            onClick={() => {
              onAddSticky(canvasPoint);
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <StickyNote className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" /> Sticky Note
            </span>
            <kbd className={kbdClass}>S</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddText(canvasPoint);
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <Type className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" /> Text Box
            </span>
            <kbd className={kbdClass}>T</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddShape('rect', canvasPoint);
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <Square className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" /> Rectangle
            </span>
            <kbd className={kbdClass}>R</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddShape('circle', canvasPoint);
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <Circle className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> Circle
            </span>
            <kbd className={kbdClass}>C</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddShape('arrow', canvasPoint);
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <ArrowUpRight className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" /> Arrow
            </span>
            <kbd className={kbdClass}>A</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddShape('line', canvasPoint);
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <Minus className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" /> Straight Line
            </span>
            <kbd className={kbdClass}>L</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onUploadImage();
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 text-pink-400" aria-hidden="true" /> Insert Image
            </span>
          </button>

          <div className={dividerClass} />

          {/* Canvas Utilities */}
          <button
            type="button"
            onClick={() => {
              onSelectAll();
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <CheckSquare className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Select All
            </span>
            <kbd className={kbdClass}>Ctrl+A</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetZoom();
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <ZoomIn className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Reset Zoom (100%)
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onExportViewport();
              onClose();
            }}
            className={`flex items-center justify-between w-full px-2.5 py-1.5 text-left rounded-xl transition-colors ${itemClass}`}
          >
            <span className="flex items-center gap-2">
              <Download className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" /> Export Viewport
            </span>
            <kbd className={kbdClass}>PNG</kbd>
          </button>
        </div>
      )}
    </div>
  );
};
