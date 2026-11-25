# Bharat Bhojan — The Indian Food Atlas
**Academic Project #25 | Traditional Indian Food-Knowledge Information System**  
*Curated Educational Prototype · BCA Fifth Semester · Database + Web Development*

---

## 📌 Design Concept & Visual Identity

**Bharat Bhojan — The Indian Food Atlas** transforms traditional Indian culinary knowledge into an interactive editorial encyclopedia and digital cultural archive.

Built in pure **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, and SQLite**, the interface uses a museum-inspired palette (**Heritage Forest Green** `#173C35`, **Archival Stone** `#F3F1EB`, **Botanical Sage** `#587D70`, and **Archival Brass** `#D9B96E`) paired with **DM Serif Display** editorial headings and **Inter / Noto Sans Devanagari** typography for regional scripts.

---

## 🌐 Repository & Live Links

- **GitHub Repository:** [https://github.com/sufiyanonly7-max/Bharat-Bhojan](https://github.com/sufiyanonly7-max/Bharat-Bhojan) (Branch: `redesign/bharat-bhojan-v2`; original pre-redesign version preserved on `main`)
- **Live Vercel Production URL:** [https://bharat-bhojan.vercel.app](https://bharat-bhojan.vercel.app)

---

## 🚀 Local Setup Instructions

### Prerequisites
- **Node.js v22.0.0+** (verified on `v26.13.1` with built-in `node:sqlite`)

### Run Locally
```bash
# 1. Install minimal dependencies (express, express-session, bcryptjs, dotenv)
npm install

# 2. Initialize & seed local SQLite database (37 dishes, 6 regions, 12 citations, admin)
npm run seed

# 3. Start the Express server
npm start
```
Open in browser:
- **Public Atlas:** [http://localhost:3000](http://localhost:3000)
- **Admin Portal:** [http://localhost:3000/admin/login.html](http://localhost:3000/admin/login.html)

To test locally with database-backed sessions enabled (`SqlSessionStore`):
```bash
USE_SQL_SESSION_STORE=true node server.js
```

---

## 🏗️ Database & Production Persistence Architecture

- **Local Development:** Uses `node:sqlite` (`DatabaseSync`) directly against `database/bharat_bhojan.db` with a normalized 11-table schema (`database/schema.sql`), foreign-key cascade rules, and B-tree indexes.
- **Vercel Serverless Deployment:**
  - Read-only Vercel bundles cannot persist local SQLite writes across function instances or redeployments (`docs/vercel-architecture-audit.md`).
  - Isolated adapters in `adapters/` support **Turso Cloud (LibSQL Serverless SQLite)** via `adapters/tursoDatabase.js` & `adapters/tursoWorker.js` plus **SQL-backed Express Sessions** via `adapters/sqlSessionStore.js`, while leaving controllers, routes, schema, and seeders unchanged.
  - `adapters/vercelBootstrap.js` automatically seeds an empty Turso database on cold start and disables public demo admin credentials (`admin123`) unless production environment variables are explicitly configured.

### Environment Variables (Configure on Vercel Dashboard; never commit values)
- `NODE_ENV` — Set to `production` on Vercel
- `SESSION_SECRET` — Strong random string for signing cookies
- `TURSO_DATABASE_URL` — Remote Turso LibSQL URL (leave empty locally for local SQLite file mode)
- `TURSO_AUTH_TOKEN` — Remote Turso database authentication token
- `ADMIN_USERNAME` — Production curator username
- `ADMIN_PASSWORD` — Strong production curator password (required before live Admin login is permitted)

*(Step-by-step instructions available in [`docs/deployment-guide.md`](docs/deployment-guide.md)).*

---

## ⚖️ Known Limitations

- **Curated Educational Scope:** Contains 37 representative regional dishes across 21 represented states (25 seeded states, 6 macro-zones, 12 verified bibliographic sources) rather than an exhaustive encyclopedia.
- **Admin CRUD on Vercel Without Turso Env Vars:** When `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are not set in Vercel Dashboard, public Atlas reads work from the seeded database bundle while live Admin login stays disabled (`HTTP 503`) until production credentials and database env vars are configured.
- **No Medical Claims:** Culinary traditions and seasonal rhythms are documented strictly for cultural and historical education.

---

## 🧪 Verification & Testing Results

| Test Suite | Command | Result |
| :--- | :--- | :--- |
| **System Integration & Admin CRUD** | `node test-system.js` | **43 Passed, 0 Failed** |
| **Endpoint & All-37-Slug Check** | `node scripts/site-health-check.js` | **19 Passed, 0 Failed** |
| **29-Step User Journey Audit** | `node scripts/e2e-browser-test.js` | **29 Passed, 0 Failed** |
| **Edge CDP Multi-Viewport & Asset Audit** | Headless Edge (`360px`–`1920px`) | **0 Console Errors, 0 Broken Images, 0 Horizontal Overflow** |

---

## 📚 Additional Redesign Documentation

- [`docs/redesign-baseline.md`](docs/redesign-baseline.md) — Original hashes & safety checkpoint
- [`docs/ui-redesign-comparison.md`](docs/ui-redesign-comparison.md) — Before & After visual comparison
- [`docs/vercel-architecture-audit.md`](docs/vercel-architecture-audit.md) — Serverless persistence & session audit
- [`docs/functionality-preservation-report.md`](docs/functionality-preservation-report.md) — Protected file SHA-256 verification
- [`docs/deployment-guide.md`](docs/deployment-guide.md) — Simple student deployment walkthrough
