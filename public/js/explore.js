/**
 * BHARAT BHOJAN — THE INDIAN FOOD ATLAS
 * Explore Foods Page Logic: Real-time search, multi-filter combinations, active filter pills, sorting & mobile filter drawer.
 * Preserves exact API routes and query contracts.
 */

let allStates = [];
let allRegions = [];
let allCategories = [];
let allSeasons = [];
let debounceTimer = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadFilterDropdowns();
    readUrlParams();
    attachEventListeners();
    fetchAndRenderFoods();
});

async function loadFilterDropdowns() {
    try {
        const [statesRes, regionsRes, catsRes, seasonsRes] = await Promise.all([
            fetch('/api/states').then(r => r.json()),
            fetch('/api/regions').then(r => r.json()),
            fetch('/api/categories').then(r => r.json()),
            fetch('/api/seasons').then(r => r.json())
        ]);

        if (regionsRes.success) {
            allRegions = regionsRes.data;
            const regionSelect = document.getElementById('filterRegion');
            if (regionSelect) {
                allRegions.forEach(r => {
                    const opt = document.createElement('option');
                    opt.value = r.name;
                    opt.textContent = `${r.name} (${r.food_count || 0})`;
                    regionSelect.appendChild(opt);
                });
            }
        }

        if (statesRes.success) {
            allStates = statesRes.data;
            const stateSelect = document.getElementById('filterState');
            if (stateSelect) {
                allStates.forEach(s => {
                    const opt = document.createElement('option');
                    opt.value = s.name;
                    opt.textContent = `${s.name} (${s.food_count || 0})`;
                    stateSelect.appendChild(opt);
                });
            }
        }

        if (catsRes.success) {
            allCategories = catsRes.data;
            const catSelect = document.getElementById('filterCategory');
            if (catSelect) {
                allCategories.forEach(c => {
                    const opt = document.createElement('option');
                    opt.value = c.name;
                    opt.textContent = `${c.name} (${c.food_count || 0})`;
                    catSelect.appendChild(opt);
                });
            }
        }

        if (seasonsRes.success) {
            allSeasons = seasonsRes.data;
            const seasonSelect = document.getElementById('filterSeason');
            if (seasonSelect) {
                allSeasons.forEach(sn => {
                    const opt = document.createElement('option');
                    opt.value = sn.name;
                    opt.textContent = `${sn.name} (${sn.food_count || 0})`;
                    seasonSelect.appendChild(opt);
                });
            }
        }
    } catch (err) {
        console.error('Failed to load filter metadata:', err);
    }
}

function readUrlParams() {
    const params = new URLSearchParams(window.location.search);

    const searchVal = params.get('search') || params.get('q');
    const stateVal = params.get('state');
    const regionVal = params.get('region');
    const seasonVal = params.get('season');
    const catVal = params.get('category');
    const vegVal = params.get('veg_type') || params.get('diet');
    const sortVal = params.get('sort');

    if (searchVal && document.getElementById('searchInput')) document.getElementById('searchInput').value = searchVal;
    if (stateVal && document.getElementById('filterState')) document.getElementById('filterState').value = stateVal;
    if (regionVal && document.getElementById('filterRegion')) document.getElementById('filterRegion').value = regionVal;
    if (seasonVal && document.getElementById('filterSeason')) document.getElementById('filterSeason').value = seasonVal;
    if (catVal && document.getElementById('filterCategory')) document.getElementById('filterCategory').value = catVal;
    if (vegVal && document.getElementById('filterDiet')) document.getElementById('filterDiet').value = vegVal;
    if (sortVal && document.getElementById('sortSelect')) document.getElementById('sortSelect').value = sortVal;
}

function attachEventListeners() {
    const searchInput = document.getElementById('searchInput');
    const filterState = document.getElementById('filterState');
    const filterRegion = document.getElementById('filterRegion');
    const filterSeason = document.getElementById('filterSeason');
    const filterCategory = document.getElementById('filterCategory');
    const filterDiet = document.getElementById('filterDiet');
    const sortSelect = document.getElementById('sortSelect');
    const resetBtn = document.getElementById('resetFiltersBtn');
    const mobileToggle = document.getElementById('mobileFilterToggle');
    const filterRail = document.getElementById('filterRailPanel');

    if (mobileToggle && filterRail) {
        mobileToggle.addEventListener('click', () => {
            const isOpen = filterRail.classList.toggle('open');
            mobileToggle.setAttribute('aria-expanded', String(isOpen));
            mobileToggle.textContent = isOpen ? '✕ Close Filters Panel' : '⚙ Open Filters Panel';
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                fetchAndRenderFoods();
            }, 280);
        });
    }

    [filterState, filterRegion, filterSeason, filterCategory, filterDiet, sortSelect].forEach(el => {
        if (el) {
            el.addEventListener('change', () => {
                fetchAndRenderFoods();
            });
        }
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', resetAllFilters);
    }
}

window.clearSingleFilter = function(elementId) {
    const el = document.getElementById(elementId);
    if (el) {
        el.value = elementId === 'sortSelect' ? 'a-z' : '';
        fetchAndRenderFoods();
    }
};

function renderActiveFilters() {
    const strip = document.getElementById('activeFiltersStrip');
    if (!strip) return;

    const filters = [
        { id: 'searchInput', label: 'Query', val: (document.getElementById('searchInput')?.value || '').trim() },
        { id: 'filterRegion', label: 'Zone', val: document.getElementById('filterRegion')?.value || '' },
        { id: 'filterState', label: 'State', val: document.getElementById('filterState')?.value || '' },
        { id: 'filterSeason', label: 'Season', val: document.getElementById('filterSeason')?.value || '' },
        { id: 'filterCategory', label: 'Category', val: document.getElementById('filterCategory')?.value || '' },
        { id: 'filterDiet', label: 'Diet', val: document.getElementById('filterDiet')?.value || '' }
    ].filter(f => f.val !== '');

    strip.innerHTML = filters.map(f => `
        <span class="active-filter-pill">
            ${escapeHtml(f.label)}: ${escapeHtml(f.val)}
            <button type="button" onclick="clearSingleFilter('${f.id}')" aria-label="Remove ${escapeHtml(f.label)} filter">×</button>
        </span>
    `).join('');
}

function resetAllFilters() {
    if (document.getElementById('searchInput')) document.getElementById('searchInput').value = '';
    if (document.getElementById('filterState')) document.getElementById('filterState').value = '';
    if (document.getElementById('filterRegion')) document.getElementById('filterRegion').value = '';
    if (document.getElementById('filterSeason')) document.getElementById('filterSeason').value = '';
    if (document.getElementById('filterCategory')) document.getElementById('filterCategory').value = '';
    if (document.getElementById('filterDiet')) document.getElementById('filterDiet').value = '';
    if (document.getElementById('sortSelect')) document.getElementById('sortSelect').value = 'a-z';
    window.history.replaceState({}, '', window.location.pathname);
    fetchAndRenderFoods();
}

async function fetchAndRenderFoods() {
    const grid = document.getElementById('foodsGrid');
    const resultsCountEl = document.getElementById('resultsCount');
    if (!grid) return;

    renderActiveFilters();

    grid.innerHTML = `
        <div class="state-container" style="grid-column: 1 / -1;">
            <div class="spinner"></div>
            <h3 class="state-title">Querying the Food Atlas...</h3>
            <p class="state-desc">Retrieving regional culinary entries from SQLite archive.</p>
        </div>
    `;

    const searchQuery = (document.getElementById('searchInput')?.value || '').trim();
    const stateVal = document.getElementById('filterState')?.value || '';
    const regionVal = document.getElementById('filterRegion')?.value || '';
    const seasonVal = document.getElementById('filterSeason')?.value || '';
    const catVal = document.getElementById('filterCategory')?.value || '';
    const vegVal = document.getElementById('filterDiet')?.value || '';
    const sortVal = document.getElementById('sortSelect')?.value || 'a-z';

    try {
        const params = new URLSearchParams();
        if (searchQuery) params.append('q', searchQuery);
        if (stateVal) params.append('state', stateVal);
        if (regionVal) params.append('region', regionVal);
        if (seasonVal) params.append('season', seasonVal);
        if (catVal) params.append('category', catVal);
        if (vegVal) params.append('veg_type', vegVal);
        if (sortVal) params.append('sort', sortVal);

        const response = await fetch(`/api/foods?${params.toString()}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Failed to retrieve food records.');
        }

        const foods = result.data || [];

        if (resultsCountEl) {
            resultsCountEl.innerHTML = `Showing <strong>${foods.length}</strong> cataloged entries`;
        }

        if (foods.length === 0) {
            grid.innerHTML = `
                <div class="state-container" style="grid-column: 1 / -1;">
                    <h3 class="state-title">No Matching Atlas Entries Found</h3>
                    <p class="state-desc">
                        No traditional food records matched your active search or filter criteria. Clear filters to view the full archive.
                    </p>
                    <button type="button" class="btn btn-primary" onclick="resetAllFilters()">Reset All Filters</button>
                </div>
            `;
            return;
        }

        grid.innerHTML = foods.map(f => createFoodCardHtml(f)).join('');
    } catch (error) {
        console.error('Fetch error:', error);
        grid.innerHTML = `
            <div class="state-container" style="grid-column: 1 / -1;">
                <h3 class="state-title">Unable to Query Archive</h3>
                <p class="state-desc">${escapeHtml(error.message)}</p>
                <button type="button" class="btn btn-secondary" onclick="fetchAndRenderFoods()">Retry Query</button>
            </div>
        `;
    }
}
