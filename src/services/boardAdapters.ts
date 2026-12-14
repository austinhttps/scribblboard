import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';
import { WebsocketProvider } from 'y-websocket';
import { Collaborator } from '../types/whiteboard';

export interface PersistenceAdapter {
  onSynced(cb: () => void): void;
  destroy(): void;
}

export interface SyncAdapter {
  onStatus(cb: (connected: boolean) => void): void;
  onSync(cb: (synced: boolean) => void): void;
  onAwarenessChange(cb: () => void): void;
  setLocalAwarenessField(field: string, value: unknown): void;
  getCollaborators(localClientId?: number): Collaborator[];
  destroy(): void;
}

export interface BoardAdapters {
  createPersistence(boardId: string, doc: Y.Doc): PersistenceAdapter | null;
  createSync(
    boardId: string,
    doc: Y.Doc,
    localUser: { name: string; color: string }
  ): SyncAdapter | null;
}

/**
 * Production browser adapters using y-indexeddb + y-websocket.
 */
export function createBrowserYjsAdapters(
  wsUrl: string = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_YJS_WS_URL) ||
    'wss://demos.yjs.dev/ws',
  readOnly: boolean = false
): BoardAdapters {
  return {
    createPersistence(boardId: string, doc: Y.Doc): PersistenceAdapter {
      const provider = new IndexeddbPersistence(`whiteboard-board-${boardId}`, doc);
      return {
        onSynced(cb) {
          provider.on('synced', cb);
        },
        destroy() {
          provider.destroy();
        },
      };
    },

    createSync(boardId: string, doc: Y.Doc, localUser: { name: string; color: string }): SyncAdapter {
      const provider = new WebsocketProvider(wsUrl, `collab-board-v3-${boardId}`, doc, {
        connect: true,
        params: readOnly ? { mode: 'view' } : undefined,
      });

      provider.awareness.setLocalStateField('user', {
        name: localUser.name,
        color: localUser.color,
      });

      return {
        onStatus(cb) {
          provider.on('status', ({ status }: { status: 'connected' | 'connecting' | 'disconnected' }) => {
            cb(status === 'connected');
          });
        },
        onSync(cb) {
          provider.on('sync', (isSynced: boolean) => {
            cb(isSynced);
          });
        },
        onAwarenessChange(cb) {
          provider.awareness.on('change', cb);
        },
        setLocalAwarenessField(field, value) {
          provider.awareness.setLocalStateField(field, value);
        },
        getCollaborators(localClientId?: number): Collaborator[] {
          const states = provider.awareness.getStates();
          const collaborators: Collaborator[] = [];
          states.forEach((state: any, clientId: number) => {
            if (clientId !== localClientId && state.user) {
              collaborators.push({
                clientId,
                name: state.user.name || 'Collaborator',
                color: state.user.color || '#6366f1',
                cursor: state.cursor || undefined,
                viewport: state.viewport || undefined,
                laserTrail: state.laserTrail || undefined,
              });
            }
          });
          return collaborators;
        },
        destroy() {
          provider.destroy();
        },
      };
    },
  };
}

/**
 * In-memory test adapter with zero IndexedDB or network dependencies.
 */
export function createInMemoryBoardAdapters(): BoardAdapters {
  return {
    createPersistence(): PersistenceAdapter {
      return {
        onSynced(cb) {
          queueMicrotask(cb);
        },
        destroy() {},
      };
    },
    createSync(_boardId, _doc, localUser): SyncAdapter {
      const awarenessState: Record<string, unknown> = { user: localUser };
      const awarenessListeners = new Set<() => void>();

      return {
        onStatus(cb) {
          queueMicrotask(() => cb(true));
        },
        onSync(cb) {
          queueMicrotask(() => cb(true));
        },
        onAwarenessChange(cb) {
          awarenessListeners.add(cb);
        },
        setLocalAwarenessField(field, value) {
          awarenessState[field] = value;
          awarenessListeners.forEach((cb) => cb());
        },
        getCollaborators(): Collaborator[] {
          return [];
        },
        destroy() {
          awarenessListeners.clear();
        },
      };
    },
  };
}
