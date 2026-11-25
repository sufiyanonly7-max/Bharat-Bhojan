# Functionality & Backend Preservation Report
**Project:** Bharat Bhojan — Traditional Indian Food Knowledge Information System  
**Baseline Branch:** `main` (`2dc296a`)  
**Redesigned Branch:** `redesign/bharat-bhojan-v2`

---

## 1. Protected Backend File Integrity Matrix

| Protected File | Baseline SHA-256 | Final SHA-256 | Status | Justification if Modified |
| :--- | :--- | :--- | :--- | :--- |
| `controllers/foodsController.js` | `618d48cc798cc352519a033e897b3eb4a0accb5c42bb658578606267f8634dbe` | `618d48cc798cc352519a033e897b3eb4a0accb5c42bb658578606267f8634dbe` | **Unchanged** | Business logic, queries & filtering preserved 100% |
| `controllers/adminController.js` | `72e156d3c15d3f0b8edecf90b19852101bfe32f7063204ff3fa8fa48dea95452` | `72e156d3c15d3f0b8edecf90b19852101bfe32f7063204ff3fa8fa48dea95452` | **Unchanged** | Auth & transactional CRUD preserved 100% |
| `controllers/metadataController.js` | `ec6d614260e9b2ef0986d377708ed309c8e0e010a3a488a823b5c0cc0ade84b4` | `ec6d614260e9b2ef0986d377708ed309c8e0e010a3a488a823b5c0cc0ade84b4` | **Unchanged** | Stats & metadata aggregations preserved 100% |
| `routes/foods.js` | `0d24da1342ddbe857ff0c80176e1c1c0e75d92ebe6681a40312737fd19129fe5` | `0d24da1342ddbe857ff0c80176e1c1c0e75d92ebe6681a40312737fd19129fe5` | **Unchanged** | Exact REST paths & routing preserved |
| `routes/metadata.js` | `8cceac2c3038f24adc7baea9b046fc6dcc1f06a730f89a5434954d1eb7e4cac6` | `8cceac2c3038f24adc7baea9b046fc6dcc1f06a730f89a5434954d1eb7e4cac6` | **Unchanged** | Exact metadata endpoints preserved |
| `routes/admin.js` | `a23d9bf48b8ef25b52fdc1df3609ad1c0fd8b35fcfbfa04bce5f7dff437ec979` | `a23d9bf48b8ef25b52fdc1df3609ad1c0fd8b35fcfbfa04bce5f7dff437ec979` | **Unchanged** | Exact admin route guards preserved |
| `middleware/auth.js` | `d160f91cdbfe7fe4cee63311a94875e799278df47ae047dc749728cdf03423e8` | `d160f91cdbfe7fe4cee63311a94875e799278df47ae047dc749728cdf03423e8` | **Unchanged** | Session authorization preserved |
| `middleware/errorHandler.js` | `426a8c4b07e42f68cbfa7559fa7d73c76c4147264880ddee08e80e754fc07c01` | `426a8c4b07e42f68cbfa7559fa7d73c76c4147264880ddee08e80e754fc07c01` | **Unchanged** | JSON error & 404 handlers preserved |
| `database/schema.sql` | `4f601ffbef94a0a9ae5c9d868e3256f3688f268bc76c7ee5a7455aa0802ca98e` | `4f601ffbef94a0a9ae5c9d868e3256f3688f268bc76c7ee5a7455aa0802ca98e` | **Unchanged** | Canonical 11-table SQLite schema preserved |
| `database/seed.js` | `c85ef9cb0371194d93ebb6a53c141e6358d50b46e262f80f0ff4587e818071ed` | `c85ef9cb0371194d93ebb6a53c141e6358d50b46e262f80f0ff4587e818071ed` | **Unchanged** | 37 dishes, 12 references & seed logic preserved |
| `database/create-admin.js` | `22a8f2b529a8311af25af17370a0f0ae527929c800d98fd686233d5b56efa27c` | `22a8f2b529a8311af25af17370a0f0ae527929c800d98fd686233d5b56efa27c` | **Unchanged** | Admin CLI password tool preserved |
| `test-system.js` | `8f591f867e23f2669ee1be4c10b854fa06d2665edb048c2f48f7b1914f988fbf` | `8f591f867e23f2669ee1be4c10b854fa06d2665edb048c2f48f7b1914f988fbf` | **Unchanged** | Original 43-assertion verification test untouched |
| `config/database.js` | `65e0c0045dc62b57b0289e0ab981c155023f0404eb5bb004cd4c2ecada4306dc` | `1f78821f7fd00e1e97798e586e338a0eb43e38996d779514d50340bf17c29ae` | **Isolated Hook** | +6 lines at top to delegate to `adapters/tursoDatabase.js` ONLY when `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN` are set; local `node:sqlite` execution path is unchanged |
| `server.js` | `59aea351183e11ea86c6b4047394b46d0a8207d7205a61c0e61fb250d2cb51e5` | `b3a518407c5261809aed44aa5353c24403c481e980c4da0adf089bb056b4fec3` | **Isolated Hook** | +11 lines to enable `trust proxy`, HTTPS `SameSite=Lax` cookie settings, and `adapters/sqlSessionStore.js` ONLY when `VERCEL` or `USE_SQL_SESSION_STORE=true` is set |

---

## 2. Frontend Files Modified & Purpose

- **Public Styles (`public/css/style.css`, `public/css/responsive.css`):** Replaced warm terracotta palette and rounded shadow cards with the **Indian Food Atlas** design tokens (`#F3F1EB`, `#182822`, `#173C35`, `#587D70`, `#D9B96E`, `#FFFFFF`, `#E4EAE5`, `#D5DDD7`), editorial grid layouts, sticky filter rail, encyclopedia article view, slide-over mobile drawer, and 360px–1920px breakpoints.
- **Public HTML (`public/*.html`):** Rebuilt markup for Homepage, Food Atlas Explorer, Food Encyclopedia Details, Regions Explorer, Seasonal Calendar, About Monograph, Sources Index, and Custom 404 while keeping existing form field & container IDs (`#searchInput`, `#filterState`, `#filterRegion`, `#filterSeason`, `#filterCategory`, `#filterDiet`, `#sortSelect`, `#regionTabs`, `#seasonTabs`, `#referencesList`, `#statsGrid`).
- **Frontend JS (`public/js/main.js`, `explore.js`, `food.js`, `regions.js`, `seasonal.js`):** Preserved 100% of API endpoints, payloads, filtering, sorting, and response expectations; updated card HTML markup (`atlas-tile`), active filter pills strip, mobile filter drawer toggle, slide-over drawer close handlers, and botanical dish plate rendering.
- **Admin UI (`admin/*.html`, `admin/admin.css`, `admin/admin.js`):** Redesigned into split login page + persistent Forest Green sidebar workspace + 5-column KPI ledger + in-page confirmation modal & inline alert banners; removed any demo credential hints on login page; preserved all `/api/admin/*` endpoints & CRUD contracts.
- **SVG Assets (`database/generate-assets.js`, `public/assets/images/*.svg`):** Regenerated 38 museum-plate illustrations in Forest/Stone/Brass palette and fixed unescaped XML `&` characters in `Goan Fish Curry` (`Kokum & Coconut`) and `Naga Pork & Bamboo` SVGs so every plate loads cleanly in browsers.

---

## 3. Compatibility & Verification Summary

- **API Compatibility:** All 17 REST endpoints return identical JSON schemas (`{ success, count, data }`, `{ authenticated, user }`, `{ id, slug }`).
- **Database Compatibility:** Identical 11-table 3NF schema, 37 dishes, 8 Bihar dishes, 21 represented states, 6 zones, 12 references.
- **Authentication Compatibility:** Verified both with default Express session and `SqlSessionStore` (`USE_SQL_SESSION_STORE=true`).
- **Regression Suites:**
  - `node test-system.js`: **43 Passed, 0 Failed**
  - `node scripts/site-health-check.js`: **19 Passed, 0 Failed** (all 37 `/api/foods/:slug` verified)
  - `node scripts/e2e-browser-test.js`: **29 Passed, 0 Failed**
  - **Edge Headless CDP Audit:** `0` console errors, `0` broken images across all 37 SVG plates, `0` horizontal overflow across `360px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`.
