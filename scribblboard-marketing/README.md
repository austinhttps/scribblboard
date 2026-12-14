# Scribblboard Marketing Site

Static marketing site for Scribblboard built with Astro v5 and Tailwind CSS v4.

## Local Development

```bash
cd scribblboard-marketing
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Vercel Deployment

Deploy this directory as a standalone Vercel project:

- **Framework Preset**: Astro
- **Root Directory**: `scribblboard-marketing`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `SITE_URL`: `https://board.austinmirando.com`

## Required DNS Records (`austinmirando.com`)

Configure the following CNAME records with your DNS provider:

- `CNAME` `app.board` -> `cname.vercel-dns.com`
- `CNAME` `board` -> `cname.vercel-dns.com`

  - `PUBLIC_CF_ANALYTICS_TOKEN` (optional): Cloudflare Web Analytics token
