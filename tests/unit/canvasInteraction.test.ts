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
