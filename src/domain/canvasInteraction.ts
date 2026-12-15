import { CanvasElement, FrameElement } from '../types/whiteboard';
import {
  SnapResult,
  calculateSnapping,
  computeElementBounds,
  moveFrameWithChildren,
} from '../utils/canvasTools';
import { updateAttachedConnectors } from '../utils/connectorUtils';

/**
 * Expand a selection ID list to include all members of any represented group.
 */
export function expandSelectionWithGroups(
  elements: CanvasElement[],
  baseIds: string[]
): string[] {
  if (baseIds.length === 0) return [];
  const baseSet = new Set(baseIds);
  const groupIds = new Set<string>();

  elements.forEach((el) => {
    if (baseSet.has(el.id) && el.groupId) {
      groupIds.add(el.groupId);
    }
  });

  if (groupIds.size === 0) return Array.from(baseSet);

  elements.forEach((el) => {
    if (el.groupId && groupIds.has(el.groupId)) {
      baseSet.add(el.id);
    }
  });

  return Array.from(baseSet);
}

/**
 * Compute snapped coordinates and alignment guides during a drag move.
 */
export function resolveDragMoveSnap(
  elements: CanvasElement[],
  draggedElement: CanvasElement,
  rawPos: { x: number; y: number },
  participatingIds: ReadonlySet<string>,
  snapToObjects: boolean,
  threshold: number = 5
): { x: number; y: number; guides: SnapResult['guides'] } {
  if (!snapToObjects) {
    return { x: rawPos.x, y: rawPos.y, guides: [] };
  }

  const tempEl: CanvasElement = { ...draggedElement, x: rawPos.x, y: rawPos.y };
  const draggedBounds = computeElementBounds(tempEl);
  const offsetX = rawPos.x - draggedBounds.minX;
  const offsetY = rawPos.y - draggedBounds.minY;
  const otherEls = elements.filter(
    (item) => item.id !== draggedElement.id && !participatingIds.has(item.id)
  );
  const snap = calculateSnapping(draggedBounds, otherEls, threshold);

  return {
    x: snap.snappedX !== undefined ? snap.snappedX + offsetX : rawPos.x,
    y: snap.snappedY !== undefined ? snap.snappedY + offsetY : rawPos.y,
    guides: snap.guides,
  };
}

export interface DragInitialEntry {
  id: string;
  x: number;
  y: number;
  points?: number[];
}

/**
 * Compute the full atomic element batch at drag end:
 * - translates dragged elements (points for pen/arrow/line, x/y otherwise)
 * - updates any attached connectors
 * - moves contained frame children when a frame is dragged
 */
export function resolveDragEndBatch(
  elements: CanvasElement[],
  initialEntries: DragInitialEntry[],
  delta: { dx: number; dy: number },
  primaryId: string
): { updated: CanvasElement[] } {
  if (delta.dx === 0 && delta.dy === 0) return { updated: [] };

  const now = Date.now();
  const updatedElements: CanvasElement[] = [];

  initialEntries.forEach((initial) => {
    const el = elements.find((item) => item.id === initial.id);
    if (!el) return;

    if (el.type === 'pen' || el.type === 'arrow' || el.type === 'line') {
      const updatedPoints = (initial.points || []).map((p, i) =>
        i % 2 === 0 ? p + delta.dx : p + delta.dy
      );
      updatedElements.push({
        ...el,
        points: updatedPoints,
        updatedAt: now,
      } as CanvasElement);
    } else {
      updatedElements.push({
        ...el,
        x: initial.x + delta.dx,
        y: initial.y + delta.dy,
        updatedAt: now,
      } as CanvasElement);
    }
  });

  const allToBatch = [...updatedElements];
  updatedElements.forEach((el) => {
    const attached = updateAttachedConnectors(el, elements);
    attached.forEach((att) => {
      const existingIdx = allToBatch.findIndex((b) => b.id === att.id);
      if (existingIdx >= 0) {
        allToBatch[existingIdx] = att;
      } else {
        allToBatch.push(att);
      }
    });
  });

  const primaryEl = elements.find((el) => el.id === primaryId);
  if (primaryEl && primaryEl.type === 'frame') {
    const movedWithChildren = moveFrameWithChildren(
      primaryEl as FrameElement,
      elements,
      delta.dx,
      delta.dy
    );
    movedWithChildren.forEach((m) => {
      if (m.id !== primaryId && !allToBatch.some((b) => b.id === m.id)) {
        allToBatch.push(m);
      }
    });
  }

  return { updated: allToBatch };
}

/**
 * Compute marquee-selected element IDs (with group expansion).
 */
export function computeMarqueeSelection(
  elements: CanvasElement[],
  box: { x1: number; y1: number; x2: number; y2: number }
): string[] {
  const minX = Math.min(box.x1, box.x2);
  const maxX = Math.max(box.x1, box.x2);
  const minY = Math.min(box.y1, box.y2);
  const maxY = Math.max(box.y1, box.y2);

  const hitIds = elements
    .filter((el) => {
      const bounds = computeElementBounds(el);
      return !(
        bounds.maxX < minX ||
        bounds.minX > maxX ||
        bounds.maxY < minY ||
        bounds.minY > maxY
      );
    })
    .map((el) => el.id);

  return expandSelectionWithGroups(elements, hitIds);
}
