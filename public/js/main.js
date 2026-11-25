/**
 * BHARAT BHOJAN — THE INDIAN FOOD ATLAS
 * Main Client Utilities, Accessible Mobile Drawer Navigation, Stats Loader & Editorial Tile Renderer
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initGlobalImageFallbacks();
    loadHomeStats();
});

/**
 * Accessible Slide-Over Mobile Drawer & Active Navigation Highlighting
 */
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

    // Highlight active route link in top editorial bar
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (currentPath === href || (href !== '/' && href !== '/index.html' && currentPath.endsWith(href))) {
            link.classList.add('active');
        }
    });
}

/**
 * Fallback handler for broken images across cards and article heroes
 */
function initGlobalImageFallbacks() {
    window.handleImageError = function(imgElement) {
        if (!imgElement) return;
        imgElement.onerror = null;
        imgElement.src = '/assets/images/placeholder.svg';
    };
}

/**
 * Live Database Platform Statistics Loader
 */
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
 * Shared Editorial Food Tile Renderer
 * Used across Home, Explore Foods, Regions, and Seasonal pages.
 * Retains exact data fields and links to /food.html?slug=...
 */
function createFoodCardHtml(food) {
    const isVeg = food.veg_type === 'Vegetarian';
    const dietClass = isVeg ? 'veg' : 'non-veg';
    const dietSymbol = isVeg ? '●' : '▲';

    const seasonsHtml = (food.seasons || [])
        .map(s => `<span class="atlas-season-pill">${escapeHtml(s)}</span>`)
        .join('');

    return `
        <article class="atlas-tile" data-id="${food.id}">
            <div class="atlas-tile-top">
                <span>${escapeHtml(food.state_name || '')} · ${escapeHtml(food.region_name || '')}</span>
                <span class="diet-tag ${dietClass}" title="${escapeHtml(food.veg_type)}">${dietSymbol} ${isVeg ? 'Veg' : 'Non-Veg'}</span>
            </div>
            <a href="/food.html?slug=${encodeURIComponent(food.slug)}" class="atlas-tile-media" aria-label="Read entry for ${escapeHtml(food.name)}">
                <img
                    src="${escapeHtml(food.image_url || '/assets/images/placeholder.svg')}"
                    alt="${escapeHtml(food.name)} (${escapeHtml(food.state_name || 'India')})"
                    loading="lazy"
                    onerror="handleImageError(this)"
                />
            </a>
            <div class="atlas-tile-body">
                <span class="atlas-tile-cat-inline">${escapeHtml(food.category_name || '')}</span>
                <h3 class="atlas-tile-title">
                    <a href="/food.html?slug=${encodeURIComponent(food.slug)}">${escapeHtml(food.name)}</a>
                </h3>
                ${food.local_name ? `<p class="atlas-tile-native">${escapeHtml(food.local_name)}</p>` : ''}
                <p class="atlas-tile-desc">${escapeHtml(food.short_description || '')}</p>
                ${seasonsHtml ? `<div class="atlas-tile-seasons">${seasonsHtml}</div>` : ''}
                <div class="atlas-tile-footer">
                    <span style="font-size: 0.74rem; color: var(--text-subtle);">Archive Entry</span>
                    <a href="/food.html?slug=${encodeURIComponent(food.slug)}" class="atlas-entry-link">
                        Read Entry ↗
                    </a>
                </div>
            </div>
        </article>
    `;
}

/**
 * Basic XSS safety utility to escape dynamic database strings
 */
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
