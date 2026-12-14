import { describe, it, expect, beforeEach } from 'vitest';
import {
  listBoards,
  upsertBoardRecord,
  removeBoardRecord,
} from '../../src/services/boardRegistry';

describe('boardRegistry', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('upserts, sorts by updatedAt desc, and removes board records', () => {
    upsertBoardRecord({ id: 'b1', name: 'Board One', updatedAt: 100, elementCount: 3 });
    upsertBoardRecord({ id: 'b2', name: 'Board Two', updatedAt: 200, elementCount: 7 });
    upsertBoardRecord({ id: 'b1', name: 'Board One Renamed', updatedAt: 300, elementCount: 5 });

    const list = listBoards();
    expect(list.map((b) => b.id)).toEqual(['b1', 'b2']);
    expect(list[0].name).toBe('Board One Renamed');

    const afterRemove = removeBoardRecord('b2');
    expect(afterRemove.map((b) => b.id)).toEqual(['b1']);
  });
});
