import React, { useEffect } from 'react';
import { X, Keyboard, Mouse, Sparkles } from 'lucide-react';
import { ThemeMode } from '../../types/whiteboard';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: ThemeMode;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose, theme = 'dark' }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const isDark = theme === 'dark';

  const toolsShortcuts = [
    { key: 'V', desc: 'Select & Move Tool' },
    { key: 'H', desc: 'Hand / Pan Tool' },
    { key: 'K', desc: 'Laser Pointer' },
    { key: 'P', desc: 'Freehand Pen' },
    { key: 'R', desc: 'Rectangle' },
    { key: 'C', desc: 'Circle / Ellipse' },
    { key: 'F', desc: 'Frame / Artboard' },
    { key: 'A', desc: 'Arrow' },
    { key: 'L', desc: 'Straight Line' },
    { key: 'S', desc: 'Sticky Note' },
    { key: 'T', desc: 'Text Item' },
    { key: 'E', desc: 'Eraser' },
  ];

  const actionShortcuts = [
    { key: 'Right-Click', desc: 'Quick actions context menu' },
    { key: 'Space + Drag', desc: 'Pan canvas smoothly' },
    { key: 'Scroll Wheel', desc: 'Zoom in / out at cursor' },
    { key: 'Del / Backspace', desc: 'Delete selected elements (unlocked only)' },
    { key: 'Ctrl + L', desc: 'Lock / Unlock selected elements' },
    { key: 'Ctrl + G', desc: 'Group selected elements (2+ items)' },
    { key: 'Ctrl + Shift + G', desc: 'Ungroup selected elements' },
    { key: 'Ctrl + C / X / V', desc: 'Copy, Cut, and Paste' },
    { key: 'Ctrl + D', desc: 'Duplicate selected elements' },
    { key: 'Ctrl + ] / [', desc: 'Bring to Front / Send to Back' },
    { key: '] / [', desc: 'Bring Forward / Send Backward' },
    { key: 'Ctrl + Z', desc: 'Undo' },
    { key: 'Ctrl + Shift + Z / Y', desc: 'Redo' },
    { key: 'Ctrl + A', desc: 'Select all elements' },
    { key: 'Esc', desc: 'Deselect / Cancel edit' },
    { key: 'Double Click', desc: 'Edit Sticky Note or Text' },
    { key: 'Drag & Drop File', desc: 'Drop images directly onto canvas' },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-modal-title"
        className={`border rounded-3xl max-w-xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto overscroll-contain ${
          isDark ? 'bg-slate-900 border-slate-700/80 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close keyboard shortcuts"
          className={`absolute top-5 right-5 p-1.5 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            isDark
              ? 'text-slate-400 hover:text-white bg-slate-800'
              : 'text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200'
          }`}
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-indigo-600/20 text-indigo-500 rounded-xl border border-indigo-500/30">
            <Keyboard className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="shortcuts-modal-title" className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Keyboard Shortcuts & Gestures
            </h2>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Navigate, sketch, and organize faster
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {/* Tools */}
          <div className={`border rounded-2xl p-4 ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Tool Hotkeys
            </h3>
            <div className="space-y-2">
              {toolsShortcuts.map((item) => (
                <div key={item.key} className="flex items-center justify-between text-xs">
                  <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{item.desc}</span>
                  <kbd className={`px-2 py-0.5 border rounded font-mono font-semibold ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-indigo-300'
                      : 'bg-white border-slate-300 text-indigo-700'
                  }`}>
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          {/* Canvas Actions & Gestures */}
          <div className={`border rounded-2xl p-4 ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
              <Mouse className="w-3.5 h-3.5" aria-hidden="true" /> Actions & Navigation
            </h3>
            <div className="space-y-2">
              {actionShortcuts.map((item) => (
                <div key={item.key} className="flex items-center justify-between text-xs">
                  <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{item.desc}</span>
                  <kbd className={`px-1.5 py-0.5 border rounded font-mono text-[11px] ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-300'
                      : 'bg-white border-slate-300 text-slate-700'
                  }`}>
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={`mt-6 pt-4 border-t flex justify-end ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors shadow-lg shadow-indigo-600/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
};
