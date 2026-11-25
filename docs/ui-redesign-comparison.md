# UI Redesign Visual Difference Report
**Project:** Bharat Bhojan — Traditional Indian Food Knowledge Information System  
**Old Identity:** Warm Terracotta & Cream Information Portal  
**New Identity:** **Bharat Bhojan — The Indian Food Atlas** (Editorial Cultural Encyclopedia & Digital Museum Archive)

---

## 1. Visual Language & Color System Transformation

| Element | Original Version (Baseline) | Redesigned Food Atlas (`redesign/bharat-bhojan-v2`) |
| :--- | :--- | :--- |
| **Background Palette** | Warm Cream (`#FAF7F2`) & Sandy Subtle (`#F3ECE1`) | Archival Off-White Stone (`#F3F1EB`) & Pale Sage Tint (`#E4EAE5`) |
| **Primary Brand Color** | Warm Terracotta (`#A8422B`) | Deep Botanical Forest Green (`#173C35`) |
| **Secondary / Highlight** | Turmeric Gold (`#D48817`) | Muted Botanical Sage (`#587D70`) & Archival Brass (`#D9B96E`) |
| **Surface Geometry** | Rounded corners (`10px–16px`), soft drop shadows | Sharp architectural hairline frames (`1px solid #D5DDD7`, `0px–4px` radius), flat museum layering |
| **Typography Hierarchy** | Georgia serif + default system stack | **DM Serif Display** editorial headings + **Inter** body + **Noto Sans Devanagari** native script |
| **Dish Visual Plates** | Uniform warm clay steam-bowl illustrations | 38 museum-plate numbered botanical/culinary SVG plates (`PLATE NO. 01..37`) in Forest/Stone/Brass tones |

---

## 2. Page-by-Page Structural Comparison

### Homepage (`/`)
- **Old Design:** Centered single-column hero with badge pill, centered heading, red-and-cream rounded buttons, white rounded search box, plain stat bar directly below, 3x2 uniform grid of rounded white cards, 6 rounded region boxes, and light footer.
- **New Design (`home-desktop.png`):**
  1. Two-tier editorial masthead featuring a forest-green classification ribbon (`Indian Knowledge Systems · Academic Project #25`) above an uncluttered single-row navbar with center links (`Discover`, `Food Atlas`, `Regions`, `Seasons`, `About`, `Sources`) and inline compact search control.
  2. **Split Editorial Hero:** Left narrative pane (`"Every Dish Has a Story."`, eyebrow line, primary & secondary actions, archive scope line) paired against a forest-green architectural specimen plaque displaying Plate 01 (`Litti Chokha — Illustrated Representation`).
  3. **Dark Forest Search Command Strip (`#173C35`)**: Full-width search band with brass gold underline input and rectangular index shortcut chips.
  4. **Hairline Bordered Metrics Ledger:** 4-cell table grid (`37`, `21`, `6`, `12`) matching editorial archive ledgers.
  5. **Asymmetrical Featured Plates Showcase:** Wide 2-column Lead Entry dossier card on top (`Bihari Malpua`) followed by 6 framed Atlas tiles.
  6. **Numbered Regional Atlas Grid (`ZONE 01..06`)** on muted botanical `#E4EAE5` surface + **Ritu-Charya Calendar Strip** + dedicated dark forest-green **Selected Bihar Food Heritage (`06`)** showcase strip.

### Navigation System
- **Old Navigation:** Stacked rounded orange `भ` logo, inline right-aligned links with peach active pill, amber `🔒 Admin` pill, simple vertical dropdown menu on mobile.
- **New Navigation:** Two-tier masthead with `भ` archival stamp emblem + uppercase subtitle, flat links underlined in brass gold (`#D9B96E`) for active state, inline desktop Atlas quick-search form, sharp outlined `Admin Portal` link, and a full-height forest-green **slide-over drawer** on mobile (`#173C35`) with numbered serif links (`01..06`).

### Food Cards / Tiles
- **Old Cards:** Rounded `10px` white cards with subtle elevation shadow, overlaid square green/red dot at top-right, dark overlapping pill at bottom-left, rounded red `View Details ->` button at bottom-right.
- **New Atlas Tiles:** Thin `1px` crisp bordered plates with top metadata header (`STATE · REGION` + inline geometric `● VEG` / `▲ NON-VEG` tag), unobstructed 3:2 museum plate frame, inline category index label (`RICE PREPARATION`), display serif title, Devanagari native subtitle, trimmed excerpt, bordered season tags, and editorial `READ ENTRY ↗` link.

### Explore Foods (`/explore.html`)
- **Old Layout:** Full-width white filter toolbar sitting *above* a 3-column grid (requiring vertical scrolling before seeing results).
- **New Atlas Explorer:** Desktop split workbench with a **290px sticky Left Filter Rail** (`Geographical Zone`, `State`, `Season`, `Category`, `Dietary Classification`, Reset control) alongside a right results area featuring an editorial search/sort bar, live **removable Active Filter Pills strip** (`State: Bihar ×`), result counter, and 3-column Atlas tile grid. On `<960px` mobile screens, the filter rail converts into an expandable filter drawer (`⚙ Open Filters Panel`).

### Food Details Page (`/food.html`)
- **Old Layout:** Soft cream hero card with dish image on left and metadata tint box on right, followed by stacked rounded white boxes (`Cultural`, `Preparation`, `Seasonality`, `Serving`, `References`) and a single sticky white `Key Ingredients` card.
- **New Encyclopedia Layout (`food-detail-litti.png`):** Crisp white encyclopedia header placing large display title, Devanagari script, quick state/region links on the left against a framed `Archival Plate Illustration` on the right. Below, numbered encyclopedia sections (`01` through `05`) sit beside a sticky multi-card **Dossier Sidebar** (`Archival Index` spec table, `Ingredients Ledger` with brass primary markers, and `Source Citations`).

### Regions Page (`/regions.html`)
- **Old Layout:** Single horizontal row of pill tabs above one rounded region box and food grid.
- **New Food Geography Experience (`regions-desktop.png`):** Prominent classification note above six numbered architectural zone panels (`ZONE 01 North India` .. `ZONE 06 North-East India` showing state and dish counts), active dark-green selected panel state, and two-column regional dossier highlighting clickable state chips and featured dishes before the full zone grid.

### Seasonal Foods Page (`/seasonal.html`)
- **Old Layout:** Row of rounded season tabs above an overview box.
- **New Ritu-Charya Calendar (`seasonal-desktop.png`):** 6-column seasonal calendar switcher displaying traditional Sanskrit *Ritu* subtitles (`GRISHMA`, `VARSHA`, `SHARAD`, `HEMANT & SHISHIR`, `VASANT`, `SARVA-RITU`), a structured dossier with dark forest dish counter plaque, 4-column contextual breakdown (`Weather & Climate`, `Crop Availability`, `Festivals & Observances`, `Culinary Practices`), and explicit classification note distinguishing cultural traditions from medical claims.

### Admin Portal (`/admin/login.html`, `/admin/dashboard.html`, `/admin/food-form.html`)
- **Old Admin UI:** Centered login card over beige background; dashboard and form pages used a dark `#1E1B18` top horizontal header bar with rounded stat cards and browser-native `confirm()` / `alert()` popups.
- **New Admin UI (`admin-login.png`, `admin-dashboard.png`, `admin-food-form.png`):**
  - **Split Editorial Login:** Full-height forest-green curatorial pane (`#173C35`) left + sharp bordered `Curator Sign In` form right (with no exposed default credentials).
  - **Sidebar Workspace:** Persistent sticky left sidebar (`260px`) housing Atlas branding, numbered curatorial routes (`01..04`), curator status badge, and sign-out control alongside a unified `#FFFFFF` 5-cell metrics ledger, searchable border-lined management table, numbered 5-section food editor form, and an accessible in-page confirmation modal + inline status banners instead of native alert boxes.
