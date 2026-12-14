# Scribblboard Sync Worker (Cloudflare Durable Objects)

Self-hosted WebSocket relay for Scribblboard's Yjs CRDT multiplayer and awareness, built on Cloudflare Workers + Durable Objects WebSocket Hibernation.

## Local Development

```bash
cd sync-worker
npm install
npm run dev
```

Health check: `GET http://127.0.0.1:8787/health`

## Deploy to Cloudflare

```bash
npx wrangler deploy
```

Copy the deployed `wss://<worker-subdomain>.workers.dev` URL and set it in your Vercel environment variables for the main whiteboard app:

- `VITE_YJS_WS_URL=wss://<worker-subdomain>.workers.dev`
