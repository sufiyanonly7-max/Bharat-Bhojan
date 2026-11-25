/**
 * BHARAT BHOJAN — THE INDIAN FOOD ATLAS
 * Editorial Geographical Region Explorer
 */

let allRegions = [];
let allStates = [];
let currentRegion = null;

// Editorial display sequence matching specification: North, South, East, West, Central, North-East
const preferredOrder = [
    'North India',
    'South India',
    'East India',
    'West India',
    'Central India',
    'North-East India'
];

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
                <span class="region-btn-num">ZONE ${num}</span>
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
    const zoneIndex = String(allRegions.findIndex(r => r.id === region.id) + 1).padStart(2, '0');

    if (infoContainer) {
        infoContainer.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
                <div>
                    <span class="section-index-label">Zone ${zoneIndex} · Regional Dossier</span>
                    <h2 style="font-family: var(--font-display); font-size: 2.15rem; color: var(--brand-primary); line-height: 1.15;">
                        ${escapeHtml(region.name)}
                    </h2>
                </div>
                <div style="background-color: var(--surface-muted); border: 1px solid var(--border-strong); padding: 0.55rem 1rem; font-weight: 700; font-size: 0.85rem; color: var(--brand-primary);">
                    ${region.food_count || 0} Documented Dishes
                </div>
            </div>

            <p style="font-size: 1.02rem; color: var(--text-muted); margin-top: 0.85rem; line-height: 1.7;">
                ${escapeHtml(region.description)}
            </p>

            <div style="margin-top: 1.5rem; padding-top: 1.15rem; border-top: 1px solid var(--border-color); display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem;">
                <div>
                    <strong style="font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--brand-secondary); display: block; margin-bottom: 0.6rem;">
                        States &amp; Territories Represented (${regionStates.length})
                    </strong>
                    <div>
                        ${regionStates.map(s => `
                            <a href="/explore.html?state=${encodeURIComponent(s.name)}" class="state-chip" title="Browse dishes from ${escapeHtml(s.name)}">
                                ${escapeHtml(s.name)}${s.food_count ? ` (${s.food_count})` : ''}
                            </a>
                        `).join('')}
                    </div>
                </div>
                <div>
                    <strong style="font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--brand-secondary); display: block; margin-bottom: 0.6rem;">
                        Featured Dishes in ${escapeHtml(region.name)}
                    </strong>
                    <div id="representativeFoodsList">
                        <span style="font-size: 0.88rem; color: var(--text-subtle);">Loading regional index...</span>
                    </div>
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
            <h3 class="state-title">Loading Plates for ${escapeHtml(regionName)}...</h3>
        </div>
    `;

    try {
        const response = await fetch(`/api/foods?region=${encodeURIComponent(regionName)}`);
        const json = await response.json();

        if (!response.ok || !json.success) {
            throw new Error(json.message || 'Failed to load foods.');
        }

        const foods = json.data || [];

        const repListEl = document.getElementById('representativeFoodsList');
        if (repListEl) {
            repListEl.innerHTML = foods.length > 0
                ? foods.slice(0, 6).map(f => `
                    <a href="/food.html?slug=${encodeURIComponent(f.slug)}" class="state-chip" style="background-color: var(--surface-muted); color: var(--brand-primary);">
                        ${escapeHtml(f.name)} ↗
                    </a>
                `).join('')
                : `<span style="font-size: 0.88rem; color: var(--text-subtle);">No dishes archived yet.</span>`;
        }

        if (foods.length === 0) {
            grid.innerHTML = `
                <div class="state-container" style="grid-column: 1 / -1;">
                    <h3 class="state-title">No Dishes Archived Yet</h3>
                    <p class="state-desc">Entries for this geographical zone will appear here once added.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = foods.map(f => createFoodCardHtml(f)).join('');
    } catch (err) {
        grid.innerHTML = `
            <div class="state-container" style="grid-column: 1 / -1;">
                <h3 class="state-title">Error Loading Regional Records</h3>
                <p class="state-desc">${escapeHtml(err.message)}</p>
            </div>
        `;
    }
}
