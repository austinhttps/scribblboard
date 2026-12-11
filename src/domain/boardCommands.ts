import { CanvasElement } from '../types/whiteboard';

export type ZOrderDirection = 'front' | 'back' | 'forward' | 'backward';

/**
 * Resolve target elements from a list of selected IDs.
 */
function resolveTargets(elements: CanvasElement[], targetIds: string[]): CanvasElement[] {
  if (targetIds.length === 0) return [];
  const idSet = new Set(targetIds);
  return elements.filter((el) => idSet.has(el.id));
}

/**
 * Toggle lock state on target elements.
 * If any target is unlocked, locks all; otherwise unlocks all.
 */
export function toggleLockCommand(
  elements: CanvasElement[],
  targetIds: string[]
): { updated: CanvasElement[] } {
  const targets = resolveTargets(elements, targetIds);
  if (targets.length === 0) return { updated: [] };

  const anyUnlocked = targets.some((el) => !el.locked);
  const now = Date.now();
  const updated = targets.map((el) => {
    const clone = { ...el, updatedAt: now };
    if (anyUnlocked) {
      clone.locked = true;
    } else {
      delete clone.locked;
    }
    return clone as CanvasElement;
  });

  return { updated };
}

/**
 * Group 2+ target elements under a fresh shared groupId.
 */
export function groupElementsCommand(
  elements: CanvasElement[],
  targetIds: string[]
): { updated: CanvasElement[]; selectedIds: string[] } {
  const targets = resolveTargets(elements, targetIds);
  if (targets.length < 2) return { updated: [], selectedIds: targetIds };

  const newGroupId = crypto.randomUUID();
  const now = Date.now();
  const updated = targets.map(
    (el) =>
      ({
        ...el,
        groupId: newGroupId,
        updatedAt: now,
      } as CanvasElement)
  );

  return { updated, selectedIds: updated.map((el) => el.id) };
}

/**
 * Ungroup all members belonging to any group represented in targetIds.
 */
export function ungroupElementsCommand(
  elements: CanvasElement[],
  targetIds: string[]
): { updated: CanvasElement[] } {
  const targets = resolveTargets(elements, targetIds);
  const groupIdsToClear = new Set(
    targets.map((el) => el.groupId).filter((gid): gid is string => Boolean(gid))
  );

  if (groupIdsToClear.size === 0) return { updated: [] };

  const now = Date.now();
  const updated = elements
    .filter((el) => el.groupId && groupIdsToClear.has(el.groupId))
    .map((el) => {
      const clone = { ...el, updatedAt: now };
      delete clone.groupId;
      return clone as CanvasElement;
    });

  return { updated };
}

/**
 * Duplicate unlocked target elements, remapping groupIds so cloned groups stay independent.
 */
export function duplicateElementsCommand(
  elements: CanvasElement[],
  targetIds: string[],
  getNextZIndex: () => number
): { created: CanvasElement[]; selectedIds: string[] } {
  const targets = resolveTargets(elements, targetIds).filter((el) => !el.locked);
  if (targets.length === 0) return { created: [], selectedIds: [] };

  const created: CanvasElement[] = [];
  const selectedIds: string[] = [];
  const groupMap = new Map<string, string>();
  const now = Date.now();

  targets.forEach((el) => {
    const newId = crypto.randomUUID();
    selectedIds.push(newId);

    let newGroupId = el.groupId;
    if (el.groupId) {
      if (!groupMap.has(el.groupId)) {
        groupMap.set(el.groupId, crypto.randomUUID());
      }
      newGroupId = groupMap.get(el.groupId);
    }

    created.push({
      ...el,
      id: newId,
      groupId: newGroupId,
      x: el.x + 30,
      y: el.y + 30,
      zIndex: getNextZIndex(),
      updatedAt: now,
    } as CanvasElement);
  });

  return { created, selectedIds };
}

/**
 * Cut target elements:
 * - If all targets are locked, returns a safe no-op.
 * - If mixed, copies all targets to clipboard while deleting only unlocked ones.
 */
export function cutElementsCommand(
  elements: CanvasElement[],
  targetIds: string[]
): {
  clipboard: CanvasElement[] | null;
  deletedIds: string[];
  remainingSelectedIds: string[];
} {
  const targets = resolveTargets(elements, targetIds);
  if (targets.length === 0) {
    return { clipboard: null, deletedIds: [], remainingSelectedIds: targetIds };
  }

  const unlocked = targets.filter((el) => !el.locked);
  if (unlocked.length === 0) {
    return { clipboard: null, deletedIds: [], remainingSelectedIds: targetIds };
  }

  const deletedIds = unlocked.map((el) => el.id);
  const deletedSet = new Set(deletedIds);
  return {
    clipboard: targets,
    deletedIds,
    remainingSelectedIds: targetIds.filter((id) => !deletedSet.has(id)),
  };
}

/**
 * Paste clipboard elements at an optional canvas point (or +25/+25 offset), remapping groupIds.
 */
export function pasteElementsCommand(
  clipboard: CanvasElement[],
  getNextZIndex: () => number,
  point?: { x: number; y: number }
): { created: CanvasElement[]; selectedIds: string[] } {
  if (clipboard.length === 0) return { created: [], selectedIds: [] };

  const groupMap = new Map<string, string>();
  let minX = Infinity;
  let minY = Infinity;

  clipboard.forEach((el) => {
    if (el.groupId && !groupMap.has(el.groupId)) {
      groupMap.set(el.groupId, crypto.randomUUID());
    }
    minX = Math.min(minX, el.x);
    minY = Math.min(minY, el.y);
  });

  const created: CanvasElement[] = [];
  const selectedIds: string[] = [];
  const now = Date.now();

  clipboard.forEach((el) => {
    const newId = crypto.randomUUID();
    selectedIds.push(newId);

    const targetX = point ? point.x + (el.x - minX) : el.x + 25;
    const targetY = point ? point.y + (el.y - minY) : el.y + 25;
    const newGroupId = el.groupId ? groupMap.get(el.groupId) : undefined;

    created.push({
      ...el,
      id: newId,
      groupId: newGroupId,
      x: targetX,
      y: targetY,
      zIndex: getNextZIndex(),
      updatedAt: now,
    } as CanvasElement);
  });

  return { created, selectedIds };
}

/**
 * Delete only unlocked target elements, preserving locked elements in selection.
 */
export function deleteUnlockedCommand(
  elements: CanvasElement[],
  targetIds: string[]
): { deletedIds: string[]; remainingSelectedIds: string[] } {
  const targets = resolveTargets(elements, targetIds);
  const deletedIds = targets.filter((el) => !el.locked).map((el) => el.id);
  if (deletedIds.length === 0) {
    return { deletedIds: [], remainingSelectedIds: targetIds };
  }
  const deletedSet = new Set(deletedIds);
  return {
    deletedIds,
    remainingSelectedIds: targetIds.filter((id) => !deletedSet.has(id)),
  };
}

/**
 * Reorder z-index for unlocked target elements.
 */
export function reorderElementsCommand(
  elements: CanvasElement[],
  targetIds: string[],
  direction: ZOrderDirection
): { updated: CanvasElement[] } {
  const targets = resolveTargets(elements, targetIds).filter((el) => !el.locked);
  if (targets.length === 0) return { updated: [] };

  const now = Date.now();
  if (direction === 'front') {
    const maxZ = Math.max(...elements.map((el) => el.zIndex ?? 0), 0);
    return {
      updated: targets.map((el, i) => ({ ...el, zIndex: maxZ + 1 + i, updatedAt: now })),
    };
  }
  if (direction === 'back') {
    const minZ = Math.min(...elements.map((el) => el.zIndex ?? 0), 0);
    return {
      updated: targets.map((el, i) => ({
        ...el,
        zIndex: minZ - 1 - (targets.length - i),
        updatedAt: now,
      })),
    };
  }
  if (direction === 'forward') {
    return {
      updated: targets.map((el) => ({ ...el, zIndex: (el.zIndex ?? 0) + 1, updatedAt: now })),
    };
  }
  return {
    updated: targets.map((el) => ({
      ...el,
      zIndex: Math.max(0, (el.zIndex ?? 0) - 1),
      updatedAt: now,
    })),
  };
}
