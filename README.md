# Hauora HR — Frontend (React + Vite + Tailwind)

The web client for the Hauora HR platform: marketing landing page, public careers portal,
and the authenticated HR app (dashboard, employees, recruitment, applicants, onboarding,
performance, AI assistant).

The backend (FastAPI) lives in a separate repo and deploys to Render.

## Local development

```bash
npm install
npm run dev          # http://localhost:5173
```

By default `/api` requests are proxied to `http://localhost:8000` (see `vite.config.ts`),
so run the backend locally alongside it. To point at a different backend without the proxy,
set `VITE_API_URL` (see below).

## Build

```bash
npm run build        # type-checks then builds to dist/
npm run preview      # serve the production build locally
```

## Environment variables

| Var | When | Description |
| --- | --- | --- |
| `VITE_API_URL` | production | Backend origin, no trailing slash, no `/api`. e.g. `https://hauora-api.onrender.com`. Leave unset in local dev to use the Vite proxy. |

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project**, import the repo. Vercel auto-detects Vite
   (build `npm run build`, output `dist`). `vercel.json` adds SPA rewrites so deep links
   like `/careers/acme` work on refresh.
3. Add an Environment Variable: **`VITE_API_URL`** = your Render backend URL
   (e.g. `https://hauora-api.onrender.com`). Apply to Production (and Preview if desired).
4. Deploy. Then add the resulting Vercel URL to the backend's `CORS_ORIGINS` on Render.

> Changing `VITE_API_URL` requires a redeploy — Vite inlines env vars at build time.
