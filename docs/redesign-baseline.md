# Bharat Bhojan – Redesign Baseline & Safety Checkpoint

**Created:** 2026-11-25  
**Source Branch:** `main` (`2dc296a`)  
**Redesign Branch:** `redesign/bharat-bhojan-v2`  
**Local Backup Directory:** `C:\Users\hp\.gemini\antigravity\scratch\bharat-bhojan-backup-v1`

---

## 1. Existing Project Status

Bharat Bhojan (Project #25 – Traditional Indian Food Knowledge Information System) is a working full-stack BCA 5th-Semester web application built on Node.js (`v26.13.1`), Express.js (`^4.21.2`), Vanilla HTML/CSS/JavaScript, and native SQLite (`node:sqlite` `DatabaseSync`).

Dataset Summary (Baseline):
- **37 Traditional Dishes** across **21 represented states/UTs** (total **25** states seeded across **6** geographical zones)
- **8 Bihar Dishes** highlighted across Magadh, Mithila, Bhojpur, and Anga heritage
- **9 Food Categories**, **6 Seasons**, **12 Bibliographic References**
- **30 Vegetarian / 7 Non-Vegetarian** classification breakdown
- **1 Administrator account** (`admin`) with bcrypt password hash

---

## 2. Existing Features Verified at Baseline

- Public Portal:
  - `/` (`public/index.html`) — Hero, search bar, live stats counters, 6 featured dishes, 6 regions, seasonal links, academic context, footer
  - `/explore.html` — Live search across name, native script, state, region, description, ingredients; filters for region, state, season, category, diet; sorting (`a-z`, `z-a`, `state`, `newest`)
  - `/food.html?slug=...` — Full dish details, native script, ingredients list, seasons, preparation traditions, cultural & festival context, serving customs, references, related dishes
  - `/regions.html` — Interactive region tabs, state chips, representative foods, dish cards
  - `/seasonal.html` — Seasonal rhythm tabs (Summer, Monsoon, Autumn, Winter, Spring, Year-round), contextual breakdown cards, dish cards
  - `/about.html` — 9-section academic overview
  - `/references.html` — Categorized bibliographic sources
  - `/404.html` — Custom 404 handler
- Admin Portal (`/admin/login.html`, `/admin/dashboard.html`, `/admin/food-form.html`):
  - Session login (`bcryptjs` verification + `express-session`)
  - Protected dashboard metrics & table search
  - Full transactional CRUD (Create, Read, Update, Delete with cascading junction cleanup)

---

## 3. Existing REST API Routes

| Method | Endpoint | Access | Controller Handler |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/foods` | Public | `foodsController.getAllFoods` |
| `GET` | `/api/foods/featured` | Public | `foodsController.getFeaturedFoods` |
| `GET` | `/api/foods/search` | Public | `foodsController.searchFoods` |
| `GET` | `/api/foods/:slug` | Public | `foodsController.getFoodBySlug` |
| `GET` | `/api/states` | Public | `metadataController.getStates` |
| `GET` | `/api/regions` | Public | `metadataController.getRegions` |
| `GET` | `/api/categories` | Public | `metadataController.getCategories` |
| `GET` | `/api/seasons` | Public | `metadataController.getSeasons` |
| `GET` | `/api/references` | Public | `metadataController.getReferences` |
| `GET` | `/api/stats` | Public | `metadataController.getStats` |
| `POST` | `/api/admin/login` | Public | `adminController.login` |
| `POST` | `/api/admin/logout` | Public | `adminController.logout` |
| `GET` | `/api/admin/check-auth` | Public | `adminController.checkAuth` |
| `GET` | `/api/admin/dashboard` | Protected | `adminController.getDashboard` |
| `GET` | `/api/admin/foods/:id` | Protected | `adminController.getFoodById` |
| `POST` | `/api/admin/foods` | Protected | `adminController.createFood` |
| `PUT` | `/api/admin/foods/:id` | Protected | `adminController.updateFood` |
| `DELETE` | `/api/admin/foods/:id` | Protected | `adminController.deleteFood` |

---

## 4. Existing Database Structure (11 Tables)

Canonical Schema (`database/schema.sql`):
`regions`, `states`, `categories`, `seasons`, `foods`, `ingredients`, `food_ingredients`, `food_seasons`, `references_tbl`, `food_references`, `admins`.

Foreign keys strictly enforced (`PRAGMA foreign_keys = ON;`), cascading deletes configured on junction tables (`food_ingredients`, `food_seasons`, `food_references`).

---

## 5. Original Test Results (Baseline)

Executed against `http://127.0.0.1:3000` prior to any UI or deployment edits:
- `node test-system.js`: **43 Passed, 0 Failed**
- `node scripts/site-health-check.js`: **19 Passed, 0 Failed** (including all 37 food detail slugs)
- `node scripts/e2e-browser-test.js`: **29 Passed, 0 Failed**

---

## 6. Protected Backend & Core Files (SHA-256 Baseline Hashes)

| File | Baseline SHA-256 |
| :--- | :--- |
| `controllers/foodsController.js` | `618d48cc798cc352519a033e897b3eb4a0accb5c42bb658578606267f8634dbe` |
| `controllers/adminController.js` | `72e156d3c15d3f0b8edecf90b19852101bfe32f7063204ff3fa8fa48dea95452` |
| `controllers/metadataController.js` | `ec6d614260e9b2ef0986d377708ed309c8e0e010a3a488a823b5c0cc0ade84b4` |
| `routes/foods.js` | `0d24da1342ddbe857ff0c80176e1c1c0e75d92ebe6681a40312737fd19129fe5` |
| `routes/metadata.js` | `8cceac2c3038f24adc7baea9b046fc6dcc1f06a730f89a5434954d1eb7e4cac6` |
| `routes/admin.js` | `a23d9bf48b8ef25b52fdc1df3609ad1c0fd8b35fcfbfa04bce5f7dff437ec979` |
| `middleware/auth.js` | `d160f91cdbfe7fe4cee63311a94875e799278df47ae047dc749728cdf03423e8` |
| `middleware/errorHandler.js` | `426a8c4b07e42f68cbfa7559fa7d73c76c4147264880ddee08e80e754fc07c01` |
| `config/database.js` | `65e0c0045dc62b57b0289e0ab981c155023f0404eb5bb004cd4c2ecada4306dc` |
| `database/schema.sql` | `4f601ffbef94a0a9ae5c9d868e3256f3688f268bc76c7ee5a7455aa0802ca98e` |
| `database/seed.js` | `c85ef9cb0371194d93ebb6a53c141e6358d50b46e262f80f0ff4587e818071ed` |
| `database/create-admin.js` | `22a8f2b529a8311af25af17370a0f0ae527929c800d98fd686233d5b56efa27c` |
| `test-system.js` | `8f591f867e23f2669ee1be4c10b854fa06d2665edb048c2f48f7b1914f988fbf` |
| `server.js` | `59aea351183e11ea86c6b4047394b46d0a8207d7205a61c0e61fb250d2cb51e5` |

---

## 7. Known Deployment Limitations at Baseline

1. **Non-Persistent SQLite on Vercel**: The current production deployment (`config/database.js`) copies `database/bharat_bhojan.db` into `/tmp/bharat_bhojan.db`. Because `/tmp` in Vercel Serverless Functions is ephemeral and isolated per container microVM, admin CRUD mutations do not survive across cold starts, different function instances, or redeployments.
2. **In-Memory Session Storage**: `server.js` uses `express-session`'s default `MemoryStore`, which does not share admin login sessions across multiple serverless function instances.
3. **Tracked ZIP Artifact**: `Bharat-Bhojan-BCA-Project.zip` is currently tracked in Git (`main`) and should be excluded in `.gitignore` on the clean redesign branch.
