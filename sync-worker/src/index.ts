import { DurableObject } from 'cloudflare:workers';

export interface Env {
  BOARD_ROOM: DurableObjectNamespace<BoardRoom>;
}

const YJS_MSG_SYNC = 0;
const YJS_SYNC_STEP_2 = 1;
const YJS_SYNC_UPDATE = 2;

/**
 * Durable Object room relaying Yjs CRDT sync and awareness frames via WebSocket Hibernation API.
 * Supports `?mode=view` clients by blocking incoming document write frames while still delivering updates.
 */
export class BoardRoom extends DurableObject<Env> {
  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket upgrade', { status: 426 });
    }

    const url = new URL(request.url);
    const readOnly = url.searchParams.get('mode') === 'view';

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ readOnly });

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    const meta = (ws.deserializeAttachment() as { readOnly?: boolean } | null) ?? {};

    if (meta.readOnly && message instanceof ArrayBuffer) {
      const bytes = new Uint8Array(message);
      // Yjs y-websocket message format: [messageType, subType, ...]
      // Block SyncStep2 (1) and Update (2) from view-only clients; allow SyncStep1 (0) and Awareness (1).
      if (bytes.length >= 2 && bytes[0] === YJS_MSG_SYNC && (bytes[1] === YJS_SYNC_STEP_2 || bytes[1] === YJS_SYNC_UPDATE)) {
        return;
      }
    }

    const sockets = this.ctx.getWebSockets();
    for (const peer of sockets) {
      if (peer === ws) continue;
      try {
        peer.send(message);
      } catch {
        // Ignore closed peer sockets; cleanup happens in webSocketClose/webSocketError
      }
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string, _wasClean: boolean): Promise<void> {
    try {
      ws.close(code, reason);
    } catch {
      // Socket already closed
    }
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    try {
      ws.close(1011, 'WebSocket error');
    } catch {
      // Socket already closed
    }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return Response.json({ ok: true, service: 'scribblboard-sync' });
    }

    // y-websocket connects to `${wsUrl}/${roomName}` (or `/ws/${roomName}`)
    const normalized = url.pathname.replace(/^\/ws\//, '/').replace(/^\/+/, '');
    const roomName = normalized.split('/')[0];

    if (!roomName) {
      return new Response('Room name required', { status: 400 });
    }

    const id = env.BOARD_ROOM.idFromName(roomName);
    const stub = env.BOARD_ROOM.get(id);
    return stub.fetch(request);
  },
};
