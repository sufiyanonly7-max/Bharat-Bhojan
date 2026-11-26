/**
 * BHARAT BHOJAN — TASTE OF INDIA
 * Shared Utilities, Verified Food Photography Resolver, Mobile Drawer Navigation & Food Card Renderer
 */

const FOOD_PHOTO_MAP = {
    'litti-chokha': '/assets/images/foods/litti-chokha.webp',
    'thekua': '/assets/images/foods/thekua.webp',
    'sattu-ghol': '/assets/images/foods/sattu-sharbat.webp',
    'silao-khaja': '/assets/images/foods/silao-khaja.webp',
    'mithila-makhana-kheer': '/assets/images/foods/makhana-kheer.webp',
    'bihari-malpua': '/assets/images/foods/malpua.webp',
    'dal-pittha': '/assets/images/foods/dal-pittha.webp',
    'gaya-tilkut': '/assets/images/foods/gaya-tilkut.webp',
    'mishti-doi': '/assets/images/foods/mishti-doi.webp',
    'machher-jhol': '/assets/images/foods/machher-jhol.webp',
    'chhena-poda': '/assets/images/foods/chhena-poda.webp',
    'dalma': '/assets/images/foods/dalma.webp',
    'sarson-ka-saag-makki-di-roti': '/assets/images/foods/sarson-saag.webp',
    'kashmiri-rogan-josh': '/assets/images/foods/rogan-josh.webp',
    'himachali-siddu': '/assets/images/foods/himachali-siddu.webp',
    'kadhi-pakora': '/assets/images/foods/kadhi-pakora.webp',
    'dal-baati-churma': '/assets/images/foods/dal-baati.webp',
    'gatte-ki-sabzi': '/assets/images/foods/gatte-sabzi.webp',
    'gujarati-dhokla': '/assets/images/foods/gujarati-dhokla.webp',
    'puran-poli': '/assets/images/foods/puran-poli.webp',
    'maharashtrian-misal-pav': '/assets/images/foods/misal-pav.webp',
    'goan-fish-curry': '/assets/images/foods/goan-fish-curry.webp',
    'goan-bebinca': '/assets/images/foods/goan-bebinca.webp',
    'traditional-masala-dosa': '/assets/images/foods/masala-dosa.webp',
    'ven-pongal': '/assets/images/foods/ven-pongal.webp',
    'kerala-appam-with-stew': '/assets/images/foods/kerala-appam.webp',
    'kerala-avial': '/assets/images/foods/kerala-avial.webp',
    'bisi-bele-bath': '/assets/images/foods/bisi-bele-bath.webp',
    'hyderabadi-haleem': '/assets/images/foods/hyderabadi-haleem.webp',
    'indori-poha': '/assets/images/foods/indori-poha.webp',
    'masor-tenga': '/assets/images/foods/masor-tenga.webp',
    'naga-pork-bamboo-shoot': '/assets/images/foods/naga-pork.webp',
    'manipuri-kangshoi': '/assets/images/foods/manipuri-kangshoi.webp',
    'himalayan-thukpa': '/assets/images/foods/himalayan-thukpa.webp'
};

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initGlobalImageFallbacks();
    loadHomeStats();
});

function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileDrawerClose = document.getElementById('mobileDrawerClose');

    const closeDrawer = () => {
        if (!mobileDrawer) return;
        mobileDrawer.classList.remove('open');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    };

    if (navToggle && mobileDrawer) {
        navToggle.addEventListener('click', () => {
            const isOpen = mobileDrawer.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            if (isOpen && mobileDrawerClose) mobileDrawerClose.focus();
        });
    }

    if (mobileDrawerClose) {
        mobileDrawerClose.addEventListener('click', closeDrawer);
    }

    if (mobileDrawer) {
        mobileDrawer.addEventListener('click', (e) => {
            if (e.target === mobileDrawer) closeDrawer();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
                closeDrawer();
                if (navToggle) navToggle.focus();
            }
        });
    }

    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (currentPath === href || (href !== '/' && href !== '/index.html' && currentPath.endsWith(href))) {
            link.classList.add('active');
        }
    });
}

function initGlobalImageFallbacks() {
    window.handleImageError = function(imgElement, fallbackUrl) {
        if (!imgElement) return;
        const targetFallback = fallbackUrl || '/assets/images/placeholder.svg';
        if (imgElement.dataset.fallbackTried === '1') {
            imgElement.onerror = null;
            imgElement.src = '/assets/images/placeholder.svg';
            return;
        }
        imgElement.dataset.fallbackTried = '1';
        imgElement.src = targetFallback;
    };
}

/**
 * Resolves the verified realistic food photograph for seeded dishes,
 * preserving custom URLs uploaded in Admin and falling back honestly to illustrations.
 */
function resolveFoodMedia(food) {
    const rawUrl = (food && food.image_url) ? food.image_url : '/assets/images/placeholder.svg';
    const isSeededSvg = rawUrl.startsWith('/assets/images/') && rawUrl.endsWith('.svg') && !rawUrl.includes('/foods/');
    const verifiedPhoto = food && FOOD_PHOTO_MAP[food.slug];

    if (verifiedPhoto && (isSeededSvg || rawUrl === '/assets/images/placeholder.svg')) {
        return {
            src: verifiedPhoto,
            fallback: rawUrl,
            isPhoto: true
        };
    }

    return {
        src: rawUrl,
        fallback: '/assets/images/placeholder.svg',
        isPhoto: !rawUrl.endsWith('.svg')
    };
}

async function loadHomeStats() {
    const statsContainer = document.getElementById('statsGrid');
    if (!statsContainer) return;

    try {
        const response = await fetch('/api/stats');
        const json = await response.json();

        if (json.success && json.data) {
            const d = json.data;
            const foodsEl = document.getElementById('statFoods');
            const statesEl = document.getElementById('statStates');
            const regionsEl = document.getElementById('statRegions');
            const refsEl = document.getElementById('statRefs');

            if (foodsEl) foodsEl.textContent = d.total_foods ?? '37';
            if (statesEl) statesEl.textContent = d.represented_states ?? '21';
            if (regionsEl) regionsEl.textContent = d.represented_regions ?? '6';
            if (refsEl) refsEl.textContent = d.total_references ?? '12';
        }
    } catch (err) {
        console.warn('Could not load live statistics:', err.message);
    }
}

/**
 * Photo-First Food Card Renderer
 * Image fills 4:3 upper half; clean metadata and clear View Details CTA below.
 */
function createFoodCardHtml(food) {
    const isVeg = food.veg_type === 'Vegetarian';
    const dietClass = isVeg ? 'veg' : 'non-veg';
    const dietSymbol = isVeg ? '●' : '▲';
    const media = resolveFoodMedia(food);

    const seasonsHtml = (food.seasons || [])
        .map(s => `<span class="season-pill">${escapeHtml(s)}</span>`)
        .join('');

    return `
        <article class="dish-card" data-id="${food.id}">
            <a href="/food.html?slug=${encodeURIComponent(food.slug)}" class="dish-card-media" aria-label="View details for ${escapeHtml(food.name)}">
                <img
                    src="${escapeHtml(media.src)}"
                    alt="${escapeHtml(food.name)} — Traditional dish of ${escapeHtml(food.state_name || 'India')}"
                    loading="lazy"
                    onerror="handleImageError(this, '${escapeHtml(media.fallback)}')"
                />
                <div class="dish-card-badges">
                    <span class="dish-state-pill">${escapeHtml(food.state_name || '')}</span>
                    ${!media.isPhoto ? `<span class="dish-illus-pill" title="Traditional Dish Illustration">Illustration</span>` : ''}
                </div>
            </a>
            <div class="dish-card-body">
                <div class="dish-card-meta-line">
                    <span class="dish-category-text">${escapeHtml(food.category_name || '')}</span>
                    <span class="diet-tag ${dietClass}" title="${escapeHtml(food.veg_type)}">${dietSymbol} ${isVeg ? 'Veg' : 'Non-Veg'}</span>
                </div>
                <h3 class="dish-card-title">
                    <a href="/food.html?slug=${encodeURIComponent(food.slug)}">${escapeHtml(food.name)}</a>
                </h3>
                ${food.local_name ? `<p class="dish-card-native">${escapeHtml(food.local_name)}</p>` : ''}
                <p class="dish-card-desc">${escapeHtml(food.short_description || '')}</p>
                ${seasonsHtml ? `<div class="dish-card-seasons">${seasonsHtml}</div>` : ''}
                <div class="dish-card-footer">
                    <span class="dish-region-note">${escapeHtml(food.region_name || '')}</span>
                    <a href="/food.html?slug=${encodeURIComponent(food.slug)}" class="view-dish-link">
                        View Details →
                    </a>
                </div>
            </div>
        </article>
    `;
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
