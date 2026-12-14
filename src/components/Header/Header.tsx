import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Undo2,
  Redo2,
  Download,
  Share2,
  Plus,
  Trash,
  HelpCircle,
  Check,
  Grid,
  FileJson,
  Upload,
  User,
  Radio,
  Pencil,
  Copy,
  Sun,
  Moon,
  FileText,
  FileCode,
  Image as ImageIcon,
  CheckCircle2,
  LayoutTemplate,
  Magnet,
  MoreHorizontal,
  X,
  FolderOpen,
  Eye,
} from 'lucide-react';
import Konva from 'konva';
import { GridType, CanvasElement, Collaborator, ThemeMode } from '../../types/whiteboard';
import {
  BoardExportFormat,
  exportBoard,
  importBoardFromJson,
} from '../../utils/exportUtils';

interface HeaderProps {
  boardId: string;
  boardName: string;
  onUpdateBoardName: (name: string) => void;
  isLoaded: boolean;
  isConnected: boolean;
  collaborators: Collaborator[];
  localUser: { name: string; color: string };
  onUpdateUserName: (name: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  canUndo: boolean;
  canRedo: boolean;
  gridType: GridType;
  onSetGridType: (type: GridType) => void;
  onUndo: () => void;
  onRedo: () => void;
  onNewBoard: () => void;
  onClearAll: () => void;
  onOpenShortcuts: () => void;
  stageRef: React.RefObject<Konva.Stage | null>;
  elements: CanvasElement[];
  onImportElements: (elements: CanvasElement[]) => void;
  onOpenTemplates?: () => void;
  snapToObjects?: boolean;
  onToggleSnapToObjects?: () => void;
  followingClientId?: number | null;
  onFollowCollaborator?: (clientId: number | null) => void;
  isReadOnly?: boolean;
  onOpenBoards?: () => void;
  onOpenShare?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  boardId,
  boardName,
  onUpdateBoardName,
  isLoaded: _isLoaded,
  isConnected,
  collaborators,
  localUser,
  onUpdateUserName,
  theme,
  onToggleTheme,
  canUndo,
  canRedo,
  gridType,
  onSetGridType,
  onUndo,
  onRedo,
  onNewBoard,
  onClearAll,
  onOpenShortcuts,
  stageRef,
  elements,
  onImportElements,
  onOpenTemplates,
  snapToObjects,
  onToggleSnapToObjects,
  followingClientId,
  onFollowCollaborator,
  isReadOnly = false,
  onOpenBoards,
  onOpenShare,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [tempUserName, setTempUserName] = useState(localUser.name);

  // Inline Board Name Editing State
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(boardName);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportDropdownRef = useRef<HTMLDivElement>(null);
  const moreDropdownRef = useRef<HTMLDivElement>(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    setNameInput(boardName);
  }, [boardName]);

  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  // Close dropdown menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    if (showExportMenu || showMoreMenu) {
      window.addEventListener('mousedown', handleClickOutside);
    }
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [showExportMenu, showMoreMenu]);

  // Close open header modals on Escape
  useEffect(() => {
    if (!showClearConfirm && !showUserModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowClearConfirm(false);
        setShowUserModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showClearConfirm, showUserModal]);

  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    onUpdateBoardName(trimmed || 'New Whiteboard');
    setIsEditingName(false);
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(boardId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleExport = (format: BoardExportFormat) => {
    exportBoard(format, {
      stage: stageRef.current,
      elements,
      boardId,
      boardName,
      theme,
    });
    setShowExportMenu(false);
  };

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const imported = await importBoardFromJson(file);
        onImportElements(imported);
        setImportError(null);
      } catch (err: any) {
        setImportError(err?.message || 'Unable to import JSON file. Check that it is a valid Scribblboard backup.');
      }
      e.target.value = '';
      setShowExportMenu(false);
    }
  };

  const totalUsersOnline = collaborators.length + 1;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-2.5 backdrop-blur-md border-b transition-colors ${
        isDark
          ? 'bg-slate-900/85 border-slate-800 text-slate-200'
          : 'bg-white/85 border-slate-200 text-slate-800'
      }`}
    >
      {/* Left: Brand & Board Management */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center flex-shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="m18 2 4 4-12 12H6v-4L18 2z" />
              <path d="m15 5 4 4" />
            </svg>
          </div>
          <div>
            <h1 translate="no" className={`text-sm font-bold tracking-tight flex items-center gap-1.5 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
              Scribblboard
            </h1>
          </div>
        </div>

        <div className={`w-[1px] h-6 ${isDark ? 'bg-slate-800' : 'bg-slate-200'} mx-1`} />

        {/* Editable Board Name */}
        <div className="flex items-center">
          {isEditingName ? (
            <input
              ref={nameInputRef}
              type="text"
              name="boardName"
              autoComplete="off"
              aria-label="Board name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onBlur={handleSaveName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveName();
                if (e.key === 'Escape') {
                  setNameInput(boardName);
                  setIsEditingName(false);
                }
              }}
              className={`px-2 py-1 text-xs font-semibold rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 max-w-[180px] sm:max-w-[220px] ${
                isDark
                  ? 'text-white bg-slate-800 border border-indigo-500'
                  : 'text-slate-900 bg-slate-100 border border-indigo-500'
              }`}
              maxLength={40}
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              className={`group flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-xl transition-colors border border-transparent max-w-[180px] sm:max-w-[220px] ${
                isDark
                  ? 'text-slate-200 hover:text-white hover:bg-slate-800 hover:border-slate-700/60'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-300'
              }`}
              title="Click to rename this whiteboard"
            >
              <span className="truncate">{boardName || 'New Whiteboard'}</span>
              <Pencil className="w-3 h-3 text-slate-400 group-hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
            </button>
          )}
        </div>

        {/* Saved Badge */}
        <div
          className={`hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
            isDark
              ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
          title="Board changes are stored locally in IndexedDB and synchronized in real-time"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
          <span>Saved</span>
        </div>

        {/* Copy Board ID Pill */}
        <div
          className={`hidden md:flex items-center gap-1.5 rounded-xl px-2.5 py-1 border ${
            isDark
              ? 'bg-slate-800/80 border-slate-700/60'
              : 'bg-slate-100 border-slate-200'
          }`}
        >
          <span className={`text-xs font-mono tabular-nums ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            ID: <span className={isDark ? 'text-slate-200' : 'text-slate-700'}>{boardId.slice(0, 8)}</span>
          </span>
          <button
            type="button"
            onClick={handleCopyId}
            aria-label="Copy board ID"
            className={`p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
            title="Copy board ID"
          >
            {copiedId ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* View-Only Indicator */}
        {isReadOnly && (
          <div className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
            <Eye className="w-3 h-3" aria-hidden="true" />
            <span>View-only</span>
          </div>
        )}

        {/* Share Link Button */}
        <button
          type="button"
          onClick={() => (onOpenShare ? onOpenShare() : handleCopyLink())}
          className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-xl transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            copiedLink
              ? 'bg-emerald-600 text-white'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
          }`}
          title="Share Edit or View-Only link"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" /> Link Copied!
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" /> Share
            </>
          )}
        </button>

        {/* My Boards Dashboard Button */}
        {onOpenBoards && (
          <button
            type="button"
            onClick={onOpenBoards}
            className={`hidden sm:flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-xl border transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isDark
                ? 'text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border-slate-700/60'
                : 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border-slate-300'
            }`}
            title="View saved local boards"
          >
            <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" /> Boards
          </button>
        )}

        {/* New Board Button */}
        <button
          type="button"
          onClick={onNewBoard}
          className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-xl border transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            isDark
              ? 'text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border-slate-700/60'
              : 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border-slate-300'
          }`}
          title="Create a fresh whiteboard with a new unique URL"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> New Board
        </button>

        {/* Live WebRTC Sync Status & Collaborators */}
        <div className="hidden lg:flex items-center gap-2">
          {/* Live Status Indicator */}
          <span
            className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
              isConnected
                ? isDark
                  ? 'bg-emerald-950/50 text-emerald-300 border-emerald-800/60'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : isDark
                ? 'bg-indigo-950/50 text-indigo-300 border-indigo-800/60'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
            }`}
            title="Real-time WebRTC Peer-to-Peer CRDT Sync is active"
          >
            <Radio className={`w-3 h-3 ${isConnected ? 'text-emerald-500 animate-pulse' : 'text-indigo-500'}`} aria-hidden="true" />
            {isConnected ? `Live Sync (${totalUsersOnline} Online)` : 'Connecting…'}
          </span>

          {/* User & Peer Avatars */}
          <div className="flex items-center -space-x-1.5 overflow-hidden">
            {/* Self Avatar */}
            <button
              type="button"
              onClick={() => {
                setTempUserName(localUser.name);
                setShowUserModal(true);
              }}
              aria-label={`Your display name: ${localUser.name}. Click to change.`}
              className={`relative group w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white ring-2 shadow-sm transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-indigo-500 ${
                isDark ? 'ring-slate-900' : 'ring-white'
              }`}
              style={{ backgroundColor: localUser.color }}
              title={`You: ${localUser.name} (Click to change)`}
            >
              {localUser.name.charAt(0).toUpperCase()}
            </button>

            {/* Remote Collaborators Avatars */}
            {collaborators.map((collab) => {
              const isFollowing = followingClientId === collab.clientId;
              return (
                <button
                  key={collab.clientId}
                  type="button"
                  onClick={() => onFollowCollaborator?.(isFollowing ? null : collab.clientId)}
                  aria-label={`${collab.name}${isFollowing ? ', following view. Click to stop.' : '. Click to follow view.'}`}
                  aria-pressed={isFollowing}
                  className={`relative group w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white ring-2 transition-transform hover:scale-110 focus-visible:outline-none ${
                    isFollowing
                      ? 'ring-emerald-400 scale-110 shadow-lg'
                      : isDark
                      ? 'ring-slate-900 shadow-sm'
                      : 'ring-white shadow-sm'
                  }`}
                  style={{ backgroundColor: collab.color }}
                  title={`${collab.name} ${isFollowing ? '(Following - Click to stop)' : '(Click to follow view)'}`}
                >
                  {collab.name.charAt(0).toUpperCase()}
                  {isFollowing && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: History, Grid, Theme, Export & Help */}
      <div className="flex items-center gap-2">
        {/* Templates Picker Button */}
        {onOpenTemplates && (
          <button
            onClick={onOpenTemplates}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-xl border transition-colors ${
              isDark
                ? 'bg-slate-800/80 border-slate-700/60 text-slate-300 hover:text-white hover:bg-slate-700'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="Browse Starter Templates"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden md:inline">Templates</span>
          </button>
        )}

        {/* Snap to Objects Toggle */}
        {onToggleSnapToObjects && (
          <button
            type="button"
            onClick={onToggleSnapToObjects}
            aria-label="Toggle smart snapping guides"
            aria-pressed={!!snapToObjects}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              snapToObjects
                ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-400'
                : isDark
                ? 'bg-slate-800/80 border-slate-700/60 text-slate-400 hover:text-slate-200'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
            title="Toggle Smart Snapping Guides"
          >
            <Magnet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Snap</span>
          </button>
        )}

        {/* Undo / Redo */}
        <div
          className={`flex items-center rounded-xl p-0.5 border ${
            isDark ? 'bg-slate-800/80 border-slate-700/60' : 'bg-slate-100 border-slate-200'
          }`}
        >
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo (Ctrl+Z)"
            className={`p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              canUndo
                ? isDark
                  ? 'text-slate-200 hover:bg-slate-700'
                  : 'text-slate-700 hover:bg-slate-200'
                : isDark
                ? 'text-slate-600 cursor-not-allowed'
                : 'text-slate-400 cursor-not-allowed'
            }`}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo (Ctrl+Y / Ctrl+Shift+Z)"
            className={`p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              canRedo
                ? isDark
                  ? 'text-slate-200 hover:bg-slate-700'
                  : 'text-slate-700 hover:bg-slate-200'
                : isDark
                ? 'text-slate-600 cursor-not-allowed'
                : 'text-slate-400 cursor-not-allowed'
            }`}
            title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
          >
            <Redo2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Grid Type Selector */}
        <div
          role="group"
          aria-label="Canvas grid style"
          className={`hidden lg:flex items-center rounded-xl p-0.5 border ${
            isDark ? 'bg-slate-800/80 border-slate-700/60' : 'bg-slate-100 border-slate-200'
          }`}
        >
          {(['dots', 'grid', 'none'] as GridType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onSetGridType(type)}
              aria-pressed={gridType === type}
              className={`px-2 py-1 text-xs font-medium rounded-lg capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                gridType === type
                  ? 'bg-indigo-600 text-white shadow'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {type === 'dots' ? <Grid className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" /> : null}
              {type}
            </button>
          ))}
        </div>

        {/* Theme Toggle (Light/Dark Mode) */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`p-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            isDark
              ? 'text-amber-400 hover:text-amber-300 bg-slate-800 hover:bg-slate-700 border-slate-700/60'
              : 'text-indigo-600 hover:text-indigo-700 bg-slate-100 hover:bg-slate-200 border-slate-300'
          }`}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
        </button>

        {/* Export Dropdown */}
        <div className="relative" ref={exportDropdownRef}>
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center gap-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-xl shadow-lg shadow-indigo-600/20 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>

          {showExportMenu && (
            <div
              className={`absolute right-0 mt-2 w-64 border rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1 ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-200'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <div className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Image & Document Exports
              </div>

              {/* High Res HD PNG */}
              <button
                onClick={() => handleExport('png-2x')}
                className={`flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="font-semibold text-indigo-400">Export All (High-Res)</span>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${isDark ? 'bg-indigo-900/60 text-indigo-300' : 'bg-indigo-100 text-indigo-700'}`}>
                  2x PNG
                </span>
              </button>

              {/* Ultra HD PNG */}
              <button
                onClick={() => handleExport('png-3x')}
                className={`flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                  <span>Ultra HD Print-Ready</span>
                </div>
                <span className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  3x PNG
                </span>
              </button>

              {/* Viewport PNG */}
              <button
                onClick={() => handleExport('png-viewport')}
                className={`flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                  <span>Current Viewport</span>
                </div>
                <span className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  1x PNG
                </span>
              </button>

              {/* JPEG Image */}
              <button
                onClick={() => handleExport('jpg')}
                className={`flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                  <span>JPEG Image (.jpg)</span>
                </div>
                <span className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  JPG
                </span>
              </button>

              {/* PDF Document */}
              <button
                onClick={() => handleExport('pdf')}
                className={`flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-rose-400" />
                  <span>PDF Document (.pdf)</span>
                </div>
                <span className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  PDF
                </span>
              </button>

              {/* Vector SVG (Google Docs/Slides & Microsoft Office) */}
              <button
                onClick={() => handleExport('svg')}
                className={`flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                }`}
                title="Scalable Vector Graphics for Google Docs, Slides, MS Word, PowerPoint, & Illustrator"
              >
                <div className="flex items-center gap-2">
                  <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Vector SVG (.svg)</span>
                </div>
                <span className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Office & Google
                </span>
              </button>

              <div className={`w-full h-[1px] my-1 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />

              <div className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Data Backup & Restore
              </div>
              <button
                onClick={() => handleExport('json')}
                className={`flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                }`}
              >
                <FileJson className="w-3.5 h-3.5 text-amber-400" /> Save Backup (.json)
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-emerald-400" /> Import Backup (.json)
              </button>
            </div>
          )}
        </div>

        {/* Hidden JSON File input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImportJSON}
          className="hidden"
        />

        {/* Clear Board */}
        <button
          type="button"
          onClick={() => setShowClearConfirm(true)}
          aria-label="Clear Board"
          className={`hidden lg:inline-flex p-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            isDark
              ? 'text-slate-400 hover:text-red-400 hover:bg-slate-800 border-slate-800'
              : 'text-slate-600 hover:text-red-600 hover:bg-slate-100 border-slate-200'
          }`}
          title="Clear Board"
        >
          <Trash className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Shortcuts Help Modal Button */}
        <button
          type="button"
          onClick={onOpenShortcuts}
          aria-label="Keyboard Shortcuts and Gestures"
          className={`hidden lg:inline-flex p-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            isDark
              ? 'text-slate-400 hover:text-white hover:bg-slate-800 border-slate-800'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-slate-200'
          }`}
          title="Keyboard Shortcuts & Gestures"
        >
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Overflow Menu for < lg viewports */}
        <div className="relative lg:hidden" ref={moreDropdownRef}>
          <button
            type="button"
            onClick={() => setShowMoreMenu((prev) => !prev)}
            aria-label="More board options"
            aria-expanded={showMoreMenu}
            className={`p-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isDark
                ? 'text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border-slate-700/60'
                : 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border-slate-300'
            }`}
            title="More options"
          >
            <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>

          {showMoreMenu && (
            <div
              className={`absolute right-0 mt-2 w-60 border rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1 ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-200'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  handleCopyId();
                  setShowMoreMenu(false);
                }}
                className={`flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Copy className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  Copy Board ID
                </span>
                <span className="font-mono text-[10px] text-slate-400">{boardId.slice(0, 8)}</span>
              </button>

              {onToggleSnapToObjects && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleSnapToObjects();
                    setShowMoreMenu(false);
                  }}
                  aria-pressed={!!snapToObjects}
                  className={`flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                    isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Magnet className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                    Smart Snapping
                  </span>
                  <span className="text-[11px] font-semibold text-indigo-400">
                    {snapToObjects ? 'On' : 'Off'}
                  </span>
                </button>
              )}

              <div className={`px-3 py-1.5 flex items-center justify-between text-xs ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                <span>Grid</span>
                <div className="flex items-center gap-1">
                  {(['dots', 'grid', 'none'] as GridType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => onSetGridType(type)}
                      aria-pressed={gridType === type}
                      className={`px-2 py-0.5 text-[11px] rounded capitalize ${
                        gridType === type
                          ? 'bg-indigo-600 text-white'
                          : isDark
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onOpenShortcuts();
                  setShowMoreMenu(false);
                }}
                className={`flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                Keyboard Shortcuts
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMoreMenu(false);
                  setShowClearConfirm(true);
                }}
                className={`flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-colors text-left ${
                  isDark ? 'text-red-400 hover:bg-red-950/50' : 'text-red-600 hover:bg-red-50'
                }`}
              >
                <Trash className="w-3.5 h-3.5" aria-hidden="true" />
                Clear Board
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Inline JSON Import Error Banner */}
      {importError &&
        createPortal(
          <div
            role="alert"
            className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl border shadow-xl text-xs font-medium ${
              isDark
                ? 'bg-red-950/95 border-red-800 text-red-200'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <span>{importError}</span>
            <button
              type="button"
              onClick={() => setImportError(null)}
              aria-label="Dismiss error"
              className="p-1 rounded-lg hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>,
          document.body
        )}

      {/* Clear Confirmation Modal (Centered in window) */}
      {showClearConfirm &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowClearConfirm(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="clear-confirm-title"
              className={`border rounded-2xl p-6 max-w-sm w-full max-h-[90vh] overflow-y-auto overscroll-contain shadow-2xl animate-in fade-in zoom-in-95 duration-150 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <h3 id="clear-confirm-title" className={`text-base font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Clear Entire Whiteboard?
              </h3>
              <p className={`text-xs mb-6 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                This will remove all shapes, notes, and drawings on this board. You can still undo this action immediately with Ctrl+Z.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className={`px-4 py-2 text-xs font-medium rounded-xl transition-colors ${
                    isDark
                      ? 'text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700'
                      : 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onClearAll();
                    setShowClearConfirm(false);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl transition-colors shadow-lg shadow-red-600/20"
                >
                  Clear Board
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* User Nickname Change Modal */}
      {showUserModal &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowUserModal(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="user-profile-modal-title"
              className={`border rounded-2xl p-6 max-w-sm w-full max-h-[90vh] overflow-y-auto overscroll-contain shadow-2xl animate-in fade-in zoom-in-95 duration-150 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-md"
                  style={{ backgroundColor: localUser.color }}
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="user-profile-modal-title" className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Your Display Profile</h3>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Shown to other collaborators in real-time</p>
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="collaborator-nickname-input" className={`block text-xs font-medium mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Collaborator Nickname
                </label>
                <input
                  id="collaborator-nickname-input"
                  type="text"
                  name="nickname"
                  autoComplete="nickname"
                  value={tempUserName}
                  onChange={(e) => setTempUserName(e.target.value)}
                  placeholder="e.g. Alex…"
                  className={`w-full px-3 py-2 border rounded-xl text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors ${
                    isDark
                      ? 'bg-slate-950 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                  maxLength={30}
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowUserModal(false)}
                  className={`px-4 py-2 text-xs font-medium rounded-xl transition-colors ${
                    isDark
                      ? 'text-slate-300 hover:text-white bg-slate-800'
                      : 'text-slate-700 hover:text-slate-900 bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (tempUserName.trim()) {
                      onUpdateUserName(tempUserName.trim());
                    }
                    setShowUserModal(false);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors shadow-lg shadow-indigo-600/20"
                >
                  Save
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
};
