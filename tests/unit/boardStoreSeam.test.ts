import { describe, it, expect } from 'vitest';
import { WhiteboardService } from '../../src/services/yjsDoc';
import { createInMemoryBoardAdapters } from '../../src/services/boardAdapters';
import { CanvasElement } from '../../src/types/whiteboard';

describe('WhiteboardService persistence & sync seam', () => {
  it('runs full board lifecycle with in-memory adapter and reactive undo state', async () => {
    const service = new WhiteboardService(createInMemoryBoardAdapters(), {
      id: 'user-1',
      name: 'Test User',
      color: '#6366f1',
    });

    const undoStates: Array<{ canUndo: boolean; canRedo: boolean }> = [];
    const unsubUndo = service.subscribeUndoState((s) => undoStates.push(s));

    service.initBoard('test-board-seam');
    await Promise.resolve();

    const rect: CanvasElement = {
      id: 'r1',
      type: 'rect',
      x: 10,
      y: 10,
      width: 80,
      height: 50,
      fill: '#1e293b',
      stroke: '#6366f1',
      strokeWidth: 2,
      zIndex: 1,
      updatedAt: Date.now(),
    };

    service.setElement(rect);
    expect(service.getElements()).toHaveLength(1);
    expect(service.canUndo()).toBe(true);

    expect(service.undo()).toBe(true);
    expect(service.getElements()).toHaveLength(0);
    expect(service.canRedo()).toBe(true);

    expect(service.redo()).toBe(true);
    expect(service.getElements()).toHaveLength(1);

    expect(undoStates.some((s) => s.canUndo)).toBe(true);
    expect(undoStates.some((s) => s.canRedo)).toBe(true);

    unsubUndo();
    service.cleanup();
  });
});
