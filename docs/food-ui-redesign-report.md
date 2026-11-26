# Bharat Bhojan — Taste of India: Visual & Food-First Redesign Report

## 1. Previous Design Problems (Editorial Atlas v2)
While the previous editorial atlas iteration established clean structure and responsiveness, visual review showed that:
- Heavy dark forest green surfaces, double hairline metadata bars, sharp square corners, and ledger-style grids made the site feel like a corporate research database or logistics dashboard.
- Abstract SVG illustrations (`litti-chokha.svg`, `thekua.svg`, etc.) dominated dish cards and heroes instead of appetizing real food photography.
- Quantitative statistics KPI ledgers appeared high on the homepage before visitors connected with real Indian cuisine.
- Text labels leaned stiff ("Query the Digital Archive", "Open Entry ↗", "Archival Plate Illustration") instead of welcoming food discovery language.

## 2. New Design Direction: "Bharat Bhojan — Taste of India"
The interface has been completely transformed into a warm, inviting, photography-led Indian culinary discovery website while keeping every backend controller, SQL query, API endpoint, session flow, and test assertion unchanged.

## 3. Color Palette Transformation
| Role | Previous Theme | New Food-First Theme | Purpose |
| :--- | :--- | :--- | :--- |
| Background | `#F3F1EB` Cold Stone | `#FFF9F1` Warm Ivory | Soft, hospitable paper backdrop letting food photos stand out |
| Primary Brand | `#173C35` Forest Green | `#C94A24` Spiced Orange-Red | Evokes roasted spices, saffron, terracotta, and warmth |
| Secondary Brand | `#587D70` Muted Sage | `#E69B32` Turmeric Gold | Highlights seasonal cards, CTAs, and regional badges |
| Accent | `#D9B96E` Brass | `#53784A` Fresh Herb Green | Native dish titles and vegetarian culinary accents |
| Deep Text / Footer | `#182822` Pine Slate | `#30251E` Deep Warm Brown | Readable roasted-cocoa warmth for headings & footer |
| Soft Surface | `#E4EAE5` Sage Grey | `#FFF0DB` Warm Peach Cream | Welcoming contrast for region section, search, and notes |
| Muted Text | `#43544E` | `#76675C` | Warm balanced metadata readability |

## 4. Typography Improvements
- **Headings:** Replaced crisp geometric `DM Serif Display` with **Fraunces**, an expressive rounded display serif whose warm soft serifs match editorial food magazines and Indian cookbook typography.
- **Body Text:** Replaced dense `Inter` with friendly, open **Poppins** paired with **Noto Sans Devanagari** for Bihar/Hindi and regional scripts.

## 5. Image Improvements & Culinary Accuracy
- **Hero Spread:** Replaced vector illustration in the homepage hero with an authentic high-resolution traditional Indian Thali spread photograph (`hero-indian-thali.webp`).
- **34 Verified Real Dish Photographs:** Every dish photograph (`800×600`, WebP `27–178 KB`) was sourced from Wikimedia Commons under verified Creative Commons licenses, visually inspected across contact sheets to verify the exact dish name, and cataloged in `docs/image-audit.md` and `docs/image-credits.md`.
- **3 Honest Illustrations Retained:** Rather than assigning inaccurate stock photos to rare hyper-regional dishes without open-license photography (`Garhwal Ka Fannah`, `Bhutte Ka Kees`, `Omita Khaar`), their original custom SVG illustrations are preserved, labeled transparently with an `Illustration` pill, and documented.
- **Graceful Fallback Chain:** Every `<img>` resolves verified photos via `resolveFoodMedia(food)` and falls back via `onerror` to the dish's original `.svg` illustration, then `/assets/images/placeholder.svg`.

## 6. Layout, Card & Homepage Restructuring
- **Food Cards:** Redesigned with `14px` rounded corners, natural elevation shadows, top `4:3` edge-to-edge food photography (`~55%` of visual card height), subtle hover scale animation, state pills, diet tags, 2-line appetizing summaries, and clear `View Details →` links.
- **Homepage Flow:** Reordered cleanly to lead with `Food Photography Hero` -> `Prominent Search` -> `Popular Traditional Foods` -> `Explore Foods by Region (with real regional photos)` -> `From the Kitchens of Bihar (8 real-photo dish tiles)` -> `Seasonal Food Discovery (with seasonal food photos)` -> `Cultural Traditions Behind Food` -> `Project Info & Stats` -> `Footer`.
- **Subpages & Admin:** Updated Explore Foods, Dish Story page (`About This Food`, `Traditional Ingredients`, `How It Is Traditionally Prepared`, `Cultural Significance`, `Seasonal Connection`, `Festivals & Occasions`, `Traditional Serving Style`, `Sources & References`, `You May Also Explore`), Regions, Seasonal Foods, About, References, 404, and the Admin Portal (`admin/login.html`, `dashboard.html`, `food-form.html`, `admin.css`) for full visual consistency.

## 7. Mobile & Responsive Enhancements
Verified clean zero-overflow rendering across **360px**, **390px**, **768px**, **1024px**, **1440px**, and **1920px** viewports, collapsible mobile filter toggle on `/explore.html`, responsive single-column stacked hero & story layout on narrow viewports, and slide-over mobile navigation drawer.
