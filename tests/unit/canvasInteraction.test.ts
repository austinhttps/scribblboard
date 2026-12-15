import { describe, it, expect } from 'vitest';
import {
  expandSelectionWithGroups,
  resolveDragMoveSnap,
  resolveDragEndBatch,
  computeMarqueeSelection,
} from '../../src/domain/canvasInteraction';
import { CanvasElement } from '../../src/types/whiteboard';

const rect = (id: string, x: number, y: number, extra: Partial<CanvasElement> = {}): CanvasElement =>
  ({
    id,
    type: 'rect',
    x,
    y,
    width: 100,
    height: 60,
    fill: 'transparent',
    stroke: '#6366f1',
    strokeWidth: 2,
    zIndex: 1,
    updatedAt: 1,
    ...extra,
  } as CanvasElement);

describe('canvasInteraction', () => {
  it('expandSelectionWithGroups includes all group members', () => {
    const els = [
      rect('a', 0, 0, { groupId: 'g1' }),
      rect('b', 100, 0, { groupId: 'g1' }),
      rect('c', 200, 0),
    ];
    expect(expandSelectionWithGroups(els, ['a']).sort()).toEqual(['a', 'b']);
  });

  it('resolveDragMoveSnap aligns to nearby peer edges when snapToObjects is true', () => {
    const a = rect('a', 100, 100);
    const b = rect('b', 0, 0);
    const snapped = resolveDragMoveSnap([a, b], b, { x: 102, y: 200 }, new Set(['b']), true, 5);
    expect(snapped.x).toBe(100);
    expect(snapped.guides.length).toBeGreaterThan(0);

    const unsnapped = resolveDragMoveSnap([a, b], b, { x: 102, y: 200 }, new Set(['b']), false, 5);
    expect(unsnapped.x).toBe(102);
    expect(unsnapped.guides).toEqual([]);
  });

  it('resolveDragMoveSnap preserves center offset for circles without teleporting', () => {
    const stationary = rect('a', 100, 100);
    const circle: CanvasElement = {
      id: 'c1',
      type: 'circle',
      x: 200,
      y: 300,
      radiusX: 60,
      radiusY: 60,
      fill: 'transparent',
      stroke: '#6366f1',
      strokeWidth: 2,
      zIndex: 2,
      updatedAt: 1,
    };

    // rawPos { x: 162, y: 300 } => minX = 102 (within 5px of stationary.minX = 100)
    // Center x should snap to 160 (100 + 60), NOT 100
    const snapped = resolveDragMoveSnap(
      [stationary, circle],
      circle,
      { x: 162, y: 300 },
      new Set(['c1']),
      true,
      5
    );
    expect(snapped.x).toBe(160);
    expect(snapped.y).toBe(300);
  });

  it('resolveDragMoveSnap preserves delta coordinates for arrow, line, and pen elements', () => {
    const stationary = rect('a', 500, 100);
    const arrow: CanvasElement = {
      id: 'arr1',
      type: 'arrow',
      x: 0,
      y: 0,
      points: [500, 300, 600, 350],
      color: '#6366f1',
      strokeWidth: 2,
      zIndex: 2,
      updatedAt: 1,
    };
    const line: CanvasElement = {
      id: 'line1',
      type: 'line',
      x: 0,
      y: 0,
      points: [500, 400, 580, 400],
      color: '#6366f1',
      strokeWidth: 2,
      zIndex: 3,
      updatedAt: 1,
    };
    const pen: CanvasElement = {
      id: 'pen1',
      type: 'pen',
      x: 0,
      y: 0,
      points: [500, 450, 540, 480],
      color: '#6366f1',
      strokeWidth: 2,
      zIndex: 4,
      updatedAt: 1,
    };

    // Dragging by delta (2, 10) => minX = 502 (within 5px of stationary.minX = 500)
    // Snapped delta x should be 0 (500 - 500), NOT 500
    for (const el of [arrow, line, pen]) {
      const snapped = resolveDragMoveSnap(
        [stationary, el],
        el,
        { x: 2, y: 10 },
        new Set([el.id]),
        true,
        5
      );
      expect(snapped.x).toBe(0);
      expect(snapped.y).toBe(10);
    }
  });

  it('resolveDragEndBatch moves frame children and translates lines/arrows', () => {
    const frame: CanvasElement = {
      id: 'f1',
      type: 'frame',
      x: 0,
      y: 0,
      width: 300,
      height: 200,
      title: 'Frame',
      zIndex: 1,
      updatedAt: 1,
    };
    const child = rect('c1', 20, 20);
    const { updated } = resolveDragEndBatch(
      [frame, child],
      [{ id: 'f1', x: 0, y: 0 }],
      { dx: 50, dy: 40 },
      'f1'
    );
    const movedFrame = updated.find((u) => u.id === 'f1');
    const movedChild = updated.find((u) => u.id === 'c1');
    expect(movedFrame?.x).toBe(50);
    expect(movedChild?.x).toBe(70);
    expect(movedChild?.y).toBe(60);
  });

  it('computeMarqueeSelection selects intersecting items and expands groups', () => {
    const els = [
      rect('a', 10, 10, { groupId: 'g1' }),
      rect('b', 500, 500, { groupId: 'g1' }),
      rect('c', 800, 800),
    ];
    expect(computeMarqueeSelection(els, { x1: 0, y1: 0, x2: 50, y2: 50 }).sort()).toEqual(['a', 'b']);
  });
});
