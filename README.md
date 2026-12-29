# ClutchScale — React Router 7 (Remix) + PostgreSQL + Drizzle Starter

Production agency starter combining **React Router 7 in framework mode (the successor to Remix)**, **PostgreSQL**, and **Drizzle ORM**, deployable to **Railway** or **Fly.io** — pre-wired for **Master Brain V2** Client Builds health checks and Medic monitoring.

## What's Included
- **React Router 7** with SSR, typed routes, web-standard loaders & actions (forms work without JavaScript)
- **PostgreSQL + Drizzle ORM** (`app/lib/schema.ts`, `app/lib/db.server.ts`) with a typed `leads` table and indexes; the table is created automatically on first use, and `drizzle-kit` scripts are included for managed migrations
- **Graceful demo mode**: with no `DATABASE_URL`, leads are kept in memory so `build`, previews and demos always work
- **Leads / Contact Form** (`app/components/LeadsForm.tsx`) with validation and a spam honeypot
- **Admin Dashboard** (`/admin`) with KPI cards, status filters, pipeline status updates and delete; protected by `ADMIN_PASSWORD` (locked in production until set)
- **Leads API**: `POST /api/leads` (public capture) and `GET /api/leads` (admin only)
- **Master Brain Ops Endpoints**: `GET /api/health` (checks the database) and `GET /api/stats`
- **Deploy configs**: multi-stage `Dockerfile`, `railway.json`, `fly.toml`
- **GitHub Actions CI** (`.github/workflows/ci.yml`) running `lint`, `typecheck`, `build` and a smoke test against Postgres
- **ClutchScale branding**: dark obsidian theme, lime `#C8FF2E` and teal `#14F1C9` accents, Space Grotesk + Plus Jakarta Sans

## Quick Start
```bash
npm install
cp .env.example .env   # set DATABASE_URL and ADMIN_PASSWORD
npm run dev
```
Open http://localhost:5173, submit the contact form, then manage leads at http://localhost:5173/admin.

## Scripts
| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route typegen + `tsc --noEmit` |
| `npm run db:push` / `db:generate` / `db:migrate` | Drizzle Kit schema management |

## Deploying to Railway
1. In Master Brain **Client Builds → Stack → Provision**, or in Railway, create a service from this repository and add a **PostgreSQL** database.
2. Set `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `ADMIN_PASSWORD`, and optionally `MASTER_BRAIN_STATS_TOKEN`.
3. Railway builds the `Dockerfile` (see `railway.json`) and checks `/api/health`.

## Deploying to Fly.io
```bash
fly launch --no-deploy          # uses fly.toml + Dockerfile
fly postgres create && fly postgres attach <postgres-app-name>
fly secrets set ADMIN_PASSWORD=... MASTER_BRAIN_STATS_TOKEN=...
fly deploy
```

## Routes
| Route | Description |
| --- | --- |
| `/` | Landing page + leads form |
| `/admin` | Leads pipeline (admin) |
| `/admin/login` | Admin password sign-in |
| `/api/health` | Health check (`database: ready \| unconfigured \| error`) |
| `/api/stats` | Lead telemetry for Master Brain |
| `/api/leads` | `POST` capture, `GET` list (admin) |
