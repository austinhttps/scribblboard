export interface BoardRecord {
  id: string;
  name: string;
  updatedAt: number;
  elementCount: number;
}

const REGISTRY_KEY = 'scribblboard_registry_v1';

/**
 * List locally saved/visited boards sorted by most recently updated.
 */
export function listBoards(): BoardRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is BoardRecord => Boolean(item && typeof item.id === 'string'))
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
  } catch {
    return [];
  }
}

/**
 * Insert or update a board record in localStorage.
 */
export function upsertBoardRecord(record: BoardRecord): BoardRecord[] {
  const existing = listBoards().filter((b) => b.id !== record.id);
  const next = [record, ...existing].slice(0, 50);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(next));
  }
  return next;
}

/**
 * Remove a board record from the local registry.
 */
export function removeBoardRecord(boardId: string): BoardRecord[] {
  const next = listBoards().filter((b) => b.id !== boardId);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(next));
  }
  return next;
}
