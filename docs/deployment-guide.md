# Bharat Bhojan — Beginner-Friendly Production Deployment Guide
**Academic Project #25 | BCA Fifth Semester**

This guide explains in plain student-friendly terms how **Bharat Bhojan — The Indian Food Atlas** runs locally on your computer vs how it runs live on the internet using **GitHub**, **Vercel**, and **Turso Cloud**.

---

## 1. Why Local Hosting and Cloud Hosting Differ

On your laptop:
- Express (`node server.js`) runs as a **single long-running process**.
- The database (`database/bharat_bhojan.db`) is a normal file on your hard drive that saves every dish you add or edit.
- Admin login sessions stay in memory (`express-session`) cleanly because the same server stays running.

On **Vercel (Serverless Cloud)**:
- Every web request spins up a temporary serverless function.
- The deployment folder (`/var/task`) is **read-only**, and `/tmp` resets whenever Vercel recycles containers or redeploys.
- Memory is NOT shared across containers, so in-memory sessions vanish between containers.

To keep **local SQLite simple for college viva** while making **production durable on Vercel**, we isolated cloud persistence inside the `adapters/` folder without changing controllers or database schema.

---

## 2. Step-by-Step Setup for Live Persistent Admin CRUD on Vercel

You already have the public Atlas live on Vercel. Whenever you want the Admin Portal (`Add`, `Edit`, `Delete`) to permanently save changes in the cloud database:

### Step 1: Create a Free Turso Cloud Database (SQLite-Compatible)
1. Sign in at **[turso.tech](https://turso.tech)** (free Starter tier, no credit card needed for basic tier or use GitHub login).
2. Create a database (for example, `bharat-bhojan-atlas`, region nearest to Mumbai / `ap-south-1` or `bom`).
3. Click **Create Token** to copy your two values:
   - **`TURSO_DATABASE_URL`** (starts with `libsql://...`)
   - **`TURSO_AUTH_TOKEN`** (long JWT string)

### Step 2: Add Production Environment Variables on Vercel
Open your Vercel project dashboard (`sufiyan-ahmad1/bharat-bhojan`) -> **Settings** -> **Environment Variables** and add:

| Variable Name | What to Enter | Purpose |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables secure HTTPS cookies on Vercel |
| `SESSION_SECRET` | Any 32+ character random secret string | Signs & protects session cookies |
| `TURSO_DATABASE_URL` | Your Turso `libsql://...` URL | Connects production app to durable Turso Cloud |
| `TURSO_AUTH_TOKEN` | Your Turso JWT auth token | Authenticates database read/write calls |
| `ADMIN_USERNAME` | Your chosen curator username | Sets your production admin login username |
| `ADMIN_PASSWORD` | A strong unique password (NOT `admin123`) | Protects the live public Admin Portal |

*(Optional: you can also run `node scripts/sync-turso.js` from your terminal with those environment variables, or simply redeploy — `adapters/vercelBootstrap.js` automatically initializes the schema & seeds all 37 dishes on the first cold start if Turso is empty!)*

### Step 3: Redeploy on Vercel
In Vercel Dashboard -> **Deployments** -> click **Redeploy** (or run `vercel.cmd deploy --prod --yes` locally).

---

## 3. How Local Viva Demo Remains 100% Simple

When running locally (`npm start` or `node server.js`):
- Do **not** set `TURSO_DATABASE_URL`.
- `config/database.js` automatically runs native `node:sqlite` on `database/bharat_bhojan.db`.
- Local `.env` keeps `DEFAULT_ADMIN_USERNAME=admin` and `DEFAULT_ADMIN_PASSWORD=admin123` for quick classroom demonstration.
