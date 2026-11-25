# Vercel Deployment Architecture Audit
**Project:** Bharat Bhojan — Traditional Indian Food Knowledge Information System  
**Date:** 2026-11-25  
**Target Platform:** Vercel Serverless Functions (Node.js)

---

## 1. Express Compatibility
Vercel natively supports Express.js applications via the serverless entrypoint `api/index.js` paired with `vercel.json` rewrites (`"/(.*)" -> "/api/index.js"`).  
- **Caveat Discovered & Resolved Earlier:** Vercel's internal rewrite engine alters `req.url` to `/api/index.js` when routing traffic. Restoring `req.url` from `req.headers['x-matched-path'] || req.headers['x-invoke-path']` inside `api/index.js` preserves all Express routes (`/`, `/api/foods`, `/api/admin/*`) cleanly without altering `routes/*.js`.

## 2. SQLite Persistence Limitations on Vercel
The baseline application stores data in `database/bharat_bhojan.db` via Node's built-in synchronous `node:sqlite` (`DatabaseSync`).
- **Read-Only Deployment Bundle:** Vercel mounts `/var/task` (where `database/bharat_bhojan.db` ships) as strictly **read-only**.
- **Ephemeral `/tmp` Storage:** Copying `bharat_bhojan.db` to `/tmp/bharat_bhojan.db` allows SQLite to open without throwing `SQLITE_READONLY`, **but `/tmp` is NOT durable**. Each serverless microVM has an isolated, temporary `/tmp` filesystem that resets on cold starts, auto-scaling, or redeployments.
- **Consequence:** Public reads work from the seeded bundle, **but Admin CRUD (`POST`, `PUT`, `DELETE` on `/api/admin/foods`) will NOT reliably persist across serverless instances or redeployments** when using file-based `/tmp` SQLite alone.

## 3. Session Persistence Limitations
The baseline `server.js` configures `express-session` without an explicit `store`, defaulting to in-memory `MemoryStore`:
- In serverless deployments, consecutive HTTP requests (`POST /api/admin/login` followed by `GET /api/admin/dashboard` or `POST /api/admin/foods`) may execute on **different Node.js isolates**, causing `MemoryStore` sessions to vanish and returning intermittent `401 Unauthorized` responses.
- Behind Vercel's HTTPS reverse proxy, `app.set('trust proxy', 1)` and appropriate cookie settings (`SameSite=Lax`, `Secure` in production) are also required for session cookies.

## 4. Required Node.js Runtime
- `package.json` specifies `"engines": { "node": ">=22.0.0" }`, required for built-in `node:sqlite` (`DatabaseSync`) locally and native `fetch` / `WebSocket` / `worker_threads` on Vercel.

## 5. Deployment Environment Variables
Production deployments must never rely on hardcoded secrets or `.env` default passwords. Required environment variables on Vercel:
- `NODE_ENV=production`
- `SESSION_SECRET` — strong cryptographic random secret for signing session cookies
- `TURSO_DATABASE_URL` — remote LibSQL / SQLite connection URL (when remote persistence is provisioned)
- `TURSO_AUTH_TOKEN` — bearer token for remote LibSQL database authentication
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` — production curator credentials (distinct from local academic defaults)

## 6. Persistent Database Options Compared

| Option | SQL Compatibility | Adapter Complexity | Vercel Tier | Impact on Existing SQLite Schema & Controllers |
| :--- | :--- | :--- | :--- | :--- |
| **Local SQLite copied to `/tmp`** *(Current Baseline)* | 100% SQLite | None | Free | Reads work; **admin writes are ephemeral / lost on cold start or redeploy** |
| **Turso Cloud (LibSQL Serverless SQLite)** | **100% SQLite SQL dialect** (`PRAGMA`, `INSERT OR IGNORE`, `datetime('now')`, `?` placeholders) | Isolated sync Worker-thread bridge (`adapters/tursoDatabase.js`) over native HTTPS `/v2/pipeline` | Free Starter Plan (`$0/mo`, `bom1` Mumbai region available) | **Zero changes to `schema.sql`, `seed.js`, `foodsController.js`, `adminController.js`, `metadataController.js`** |
| **Neon / Supabase PostgreSQL** | Postgres SQL (`SERIAL`, `$1`, syntax differences) | High — must translate SQL dialects across controllers & `schema.sql` | Free Tier | High risk of subtly breaking existing SQL queries |

## 7. Impact on Existing Application
- **Local Development:** Remains 100% unchanged (`node:sqlite` reading/writing `database/bharat_bhojan.db` with instant setup via `npm run seed` and `npm start`).
- **Controllers & Routes:** All existing REST contracts, JSON payloads, validation rules, search queries, and CRUD behaviors remain preserved.
- **Session Compatibility:** Switching `express-session`'s store in Vercel production mode to a database-backed `SqlSessionStore` (`sessions` table storing `{ sid, sess, expires }`) preserves `middleware/auth.js` and `controllers/adminController.js` intact while making sessions durable across every serverless instance.

## 8. Recommended Safe Solution
1. Keep local SQLite + `node:sqlite` as the default academic engine when `TURSO_DATABASE_URL` is unset.
2. Add an isolated deployment database adapter (`adapters/tursoDatabase.js` + `adapters/tursoWorker.js`) activated solely when `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN` are set, exposing the exact synchronous helper interface (`queryAll`, `queryOne`, `execute`, `execScript`, `transaction`, `getDb().prepare()`) over Turso's transactional HTTP `/v2/pipeline` protocol via a persistent Node worker thread.
3. Add an isolated `SqlSessionStore` (`adapters/sqlSessionStore.js`) wired into `server.js` when running on Vercel / production (`process.env.VERCEL || process.env.USE_SQL_SESSION_STORE`) along with `trust proxy` and secure cookie flags so sessions persist across serverless instances and redeployments.
4. Provision a free Turso (`tursocloud/database` Starter `$0/month`) store linked to the Vercel project (with user authorization if Vercel Marketplace confirmation is required), seed the 37 dishes & production admin credentials into Turso, configure `SESSION_SECRET` in Vercel env vars, and verify full persistent Admin CRUD directly on the live `.vercel.app` URL.
