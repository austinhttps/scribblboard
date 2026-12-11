import { describe, it, expect } from 'vitest';
import {
  toggleLockCommand,
  groupElementsCommand,
  ungroupElementsCommand,
  duplicateElementsCommand,
  cutElementsCommand,
  pasteElementsCommand,
  deleteUnlockedCommand,
  reorderElementsCommand,
} from '../../src/domain/boardCommands';
import { CanvasElement } from '../../src/types/whiteboard';

const makeRect = (id: string, overrides: Partial<CanvasElement> = {}): CanvasElement =>
  ({
    id,
    type: 'rect',
    x: 10,
    y: 20,
    width: 100,
    height: 60,
    fill: '#1e293b',
    stroke: '#6366f1',
    strokeWidth: 2,
    zIndex: 1,
    updatedAt: 1,
    ...overrides,
  } as CanvasElement);

describe('boardCommands', () => {
  it('toggleLockCommand locks all if any is unlocked, else unlocks all', () => {
    const a = makeRect('a');
    const b = makeRect('b', { locked: true });
    const first = toggleLockCommand([a, b], ['a', 'b']);
    expect(first.updated.every((el) => el.locked === true)).toBe(true);

    const second = toggleLockCommand(first.updated, ['a', 'b']);
    expect(second.updated.every((el) => el.locked === undefined)).toBe(true);
  });

  it('groupElementsCommand and ungroupElementsCommand share & clear groupId', () => {
    const a = makeRect('a');
    const b = makeRect('b');
    const grouped = groupElementsCommand([a, b], ['a', 'b']);
    expect(grouped.updated).toHaveLength(2);
    expect(grouped.updated[0].groupId).toBeTruthy();
    expect(grouped.updated[0].groupId).toBe(grouped.updated[1].groupId);

    const ungrouped = ungroupElementsCommand(grouped.updated, ['a']);
    expect(ungrouped.updated).toHaveLength(2);
    expect(ungrouped.updated.every((el) => el.groupId === undefined)).toBe(true);
  });

  it('duplicateElementsCommand shields locked elements and remaps groupIds', () => {
    const a = makeRect('a', { groupId: 'g1' });
    const b = makeRect('b', { groupId: 'g1' });
    const c = makeRect('c', { locked: true });
    let z = 10;
    const { created } = duplicateElementsCommand([a, b, c], ['a', 'b', 'c'], () => ++z);
    expect(created).toHaveLength(2);
    expect(created[0].groupId).toBeTruthy();
    expect(created[0].groupId).not.toBe('g1');
    expect(created[0].groupId).toBe(created[1].groupId);
    expect(created[0].x).toBe(40);
  });

  it('cutElementsCommand is a safe no-op when all targets are locked and preserves locked on mixed', () => {
    const locked = makeRect('l', { locked: true });
    const unlocked = makeRect('u');

    const allLocked = cutElementsCommand([locked], ['l']);
    expect(allLocked.clipboard).toBeNull();
    expect(allLocked.deletedIds).toEqual([]);

    const mixed = cutElementsCommand([locked, unlocked], ['l', 'u']);
    expect(mixed.clipboard).toHaveLength(2);
    expect(mixed.deletedIds).toEqual(['u']);
    expect(mixed.remainingSelectedIds).toEqual(['l']);
  });

  it('pasteElementsCommand remaps groupIds and offsets at target point', () => {
    const a = makeRect('a', { x: 100, y: 200, groupId: 'g1' });
    const b = makeRect('b', { x: 150, y: 220, groupId: 'g1' });
    let z = 5;
    const { created } = pasteElementsCommand([a, b], () => ++z, { x: 0, y: 0 });
    expect(created).toHaveLength(2);
    expect(created[0].x).toBe(0);
    expect(created[0].y).toBe(0);
    expect(created[1].x).toBe(50);
    expect(created[1].y).toBe(20);
    expect(created[0].groupId).not.toBe('g1');
    expect(created[0].groupId).toBe(created[1].groupId);
  });

  it('deleteUnlockedCommand and reorderElementsCommand skip locked elements', () => {
    const locked = makeRect('l', { locked: true, zIndex: 2 });
    const unlocked = makeRect('u', { zIndex: 2 });

    const del = deleteUnlockedCommand([locked, unlocked], ['l', 'u']);
    expect(del.deletedIds).toEqual(['u']);
    expect(del.remainingSelectedIds).toEqual(['l']);

    const reordered = reorderElementsCommand([locked, unlocked], ['l', 'u'], 'front');
    expect(reordered.updated.map((e) => e.id)).toEqual(['u']);
    expect(reordered.updated[0].zIndex).toBeGreaterThan(2);
  });
});
