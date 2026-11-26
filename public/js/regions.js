/**
 * BHARAT BHOJAN — TASTE OF INDIA
 * Regions Discovery Explorer with Verified Regional Photography
 */

let allRegions = [];
let allStates = [];
let currentRegion = null;

const preferredOrder = [
    'North India',
    'South India',
    'East India',
    'West India',
    'Central India',
    'North-East India'
];

const regionFeaturePhoto = {
    'North India': { img: '/assets/images/foods/sarson-saag.webp', caption: 'Sarson Ka Saag & Makki Di Roti (Punjab)' },
    'South India': { img: '/assets/images/foods/masala-dosa.webp', caption: 'Traditional Masala Dosa (Karnataka)' },
    'East India': { img: '/assets/images/foods/litti-chokha.webp', caption: 'Traditional Litti Chokha (Bihar)' },
    'West India': { img: '/assets/images/foods/dal-baati.webp', caption: 'Dal Baati Churma (Rajasthan)' },
    'Central India': { img: '/assets/images/foods/indori-poha.webp', caption: 'Indori Poha (Madhya Pradesh)' },
    'North-East India': { img: '/assets/images/foods/naga-pork.webp', caption: 'Naga Pork with Bamboo Shoot (Nagaland)' }
};

document.addEventListener('DOMContentLoaded', async () => {
    await loadInitialData();
});

async function loadInitialData() {
    try {
        const [regionsRes, statesRes] = await Promise.all([
            fetch('/api/regions').then(r => r.json()),
            fetch('/api/states').then(r => r.json())
        ]);

        if (regionsRes.success) {
            allRegions = [...regionsRes.data].sort((a, b) => {
                const idxA = preferredOrder.indexOf(a.name);
                const idxB = preferredOrder.indexOf(b.name);
                return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
            });
        }
        if (statesRes.success) allStates = statesRes.data;

        renderRegionTabs();

        const params = new URLSearchParams(window.location.search);
        const urlRegion = params.get('region');

        if (urlRegion && allRegions.some(r => r.name.toLowerCase() === urlRegion.toLowerCase())) {
            selectRegion(allRegions.find(r => r.name.toLowerCase() === urlRegion.toLowerCase()));
        } else if (allRegions.length > 0) {
            selectRegion(allRegions[0]);
        }
    } catch (err) {
        console.error('Failed to initialize regions page:', err);
    }
}

function renderRegionTabs() {
    const tabsContainer = document.getElementById('regionTabs');
    if (!tabsContainer) return;

    tabsContainer.innerHTML = allRegions.map((r, idx) => {
        const stateCount = allStates.filter(s => s.region_id === r.id).length;
        const num = String(idx + 1).padStart(2, '0');
        return `
            <button type="button" class="region-panel-btn" role="tab" data-id="${r.id}" onclick="handleTabClick(${r.id})">
                <span class="region-btn-num">Region ${num}</span>
                <span class="region-btn-name">${escapeHtml(r.name)}</span>
                <span class="region-btn-meta">${stateCount} States · ${r.food_count || 0} Dishes</span>
            </button>
        `;
    }).join('');
}

window.handleTabClick = function(regionId) {
    const selected = allRegions.find(r => r.id === regionId);
    if (selected) selectRegion(selected);
};

async function selectRegion(region) {
    currentRegion = region;

    document.querySelectorAll('.region-panel-btn').forEach(btn => {
        const isActive = Number(btn.getAttribute('data-id')) === region.id;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });

    const newUrl = `${window.location.pathname}?region=${encodeURIComponent(region.name)}`;
    window.history.replaceState({ region: region.name }, '', newUrl);

    const infoContainer = document.getElementById('regionDetailBox');
    const regionStates = allStates.filter(s => s.region_id === region.id);
    const feature = regionFeaturePhoto[region.name] || { img: '/assets/images/foods/hero-indian-thali.webp', caption: region.name };

    if (infoContainer) {
        infoContainer.innerHTML = `
            <div class="zone-showcase-grid">
                <div>
                    <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
                        <span class="section-kicker" style="margin-bottom: 0;">Culinary Zone Spotlight</span>
                        <span class="season-pill">${region.food_count || 0} Traditional Dishes</span>
                    </div>
                    <h2 style="font-family: var(--font-display); font-size: 2.2rem; color: var(--brand-primary); line-height: 1.15; margin-bottom: 0.75rem;">
                        ${escapeHtml(region.name)}
                    </h2>
                    <p style="font-size: 1rem; color: var(--text-muted); line-height: 1.7; margin-bottom: 1.25rem;">
                        ${escapeHtml(region.description)}
                    </p>

                    <div style="margin-bottom: 1.25rem;">
                        <strong style="font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-subtle); display: block; margin-bottom: 0.45rem;">
                            Browse States in ${escapeHtml(region.name)} (${regionStates.length})
                        </strong>
                        <div>
                            ${regionStates.map(s => `
                                <a href="/explore.html?state=${encodeURIComponent(s.name)}" class="state-chip" title="Explore dishes from ${escapeHtml(s.name)}">
                                    ${escapeHtml(s.name)}${s.food_count ? ` (${s.food_count})` : ''}
                                </a>
                            `).join('')}
                        </div>
                    </div>

                    <a href="/explore.html?region=${encodeURIComponent(region.name)}" class="btn btn-primary btn-sm">
                        Explore ${escapeHtml(region.name)} Catalog →
                    </a>
                </div>

                <div>
                    <div class="food-story-photo-wrap" style="border-width: 4px;">
                        <img src="${escapeHtml(feature.img)}" alt="${escapeHtml(feature.caption)}" />
                    </div>
                    <p style="font-size: 0.8rem; color: var(--text-subtle); text-align: center; margin-top: 0.55rem;">
                        Featured Dish: ${escapeHtml(feature.caption)}
                    </p>
                </div>
            </div>
        `;
    }

    await loadFoodsForRegion(region.name);
}

async function loadFoodsForRegion(regionName) {
    const grid = document.getElementById('regionFoodsGrid');
    if (!grid) return;

    grid.innerHTML = `
        <div class="state-container" style="grid-column: 1 / -1;">
            <div class="spinner"></div>
            <h3 class="state-title">Loading Dishes from ${escapeHtml(regionName)}...</h3>
        </div>
    `;

    try {
        const response = await fetch(`/api/foods?region=${encodeURIComponent(regionName)}`);
        const json = await response.json();

        if (!response.ok || !json.success) {
            throw new Error(json.message || 'Failed to load foods.');
        }

        const foods = json.data || [];

        if (foods.length === 0) {
            grid.innerHTML = `
                <div class="state-container" style="grid-column: 1 / -1;">
                    <h3 class="state-title">No Dishes Found</h3>
                    <p class="state-desc">Dishes for ${escapeHtml(regionName)} will appear here once added.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = foods.map(f => createFoodCardHtml(f)).join('');
    } catch (err) {
        grid.innerHTML = `
            <div class="state-container" style="grid-column: 1 / -1;">
                <h3 class="state-title">Error Loading Regional Dishes</h3>
                <p class="state-desc">${escapeHtml(err.message)}</p>
            </div>
        `;
    }
}
