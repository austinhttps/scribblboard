import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sanitizeExportFileName, exportBoard } from '../../src/utils/exportUtils';

describe('boardExport', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('sanitizeExportFileName normalizes board names and falls back to whiteboard', () => {
    expect(sanitizeExportFileName('Sprint Retro #4!')).toBe('sprint-retro--4-');
    expect(sanitizeExportFileName('')).toBe('whiteboard');
    expect(sanitizeExportFileName(undefined)).toBe('whiteboard');
  });

  it('exportBoard dispatches json and svg without requiring a Konva stage', () => {
    const createObjectURL = vi.fn(() => 'blob:mock');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    exportBoard('json', { elements: [], boardId: '12345678-abcd' });
    exportBoard('svg', { elements: [], boardId: '12345678-abcd', boardName: 'Arch Sync' });

    expect(createObjectURL).toHaveBeenCalledTimes(2);
    expect(revokeObjectURL).toHaveBeenCalledTimes(2);
    expect(clickSpy).toHaveBeenCalledTimes(2);
  });
});
