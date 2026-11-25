/**
 * BHARAT BHOJAN — THE INDIAN FOOD ATLAS
 * Editorial Seasonal Calendar (Ritu-Charya) Renderer
 */

let allSeasons = [];
let activeSeason = 'Winter';

const seasonalContexts = {
    'Summer': {
        ritu: 'Grishma Ritu',
        months: 'April – June',
        weather: 'Intense dry heat and high daytime temperatures across river plains and peninsular plateaus.',
        harvest: 'Roasted Bengal gram (sattu), barley, spring pulses, green mangoes, and cooling mint.',
        festivals: 'Baisakhi, Poila Boishakh, and regional summer temple fairs.',
        tradition: 'Hydrating earthen-pot sattu infusions, light elephant-apple fish broths, fermented panta bhat, and buttermilk.'
    },
    'Monsoon': {
        ritu: 'Varsha Ritu',
        months: 'July – August',
        weather: 'Heavy monsoon rains, high ambient humidity, and freshly replenished river valleys.',
        harvest: 'Tender fresh sweetcorn (bhutta), monsoon gourds, leafy wild greens, fresh ginger, and turmeric.',
        festivals: 'Teej, Raksha Bandhan, and Krishna Janmashtami.',
        tradition: 'Hot steamed corn preparations (bhutte ka kees), warm spiced kadhi, and warming aromatics.'
    },
    'Autumn': {
        ritu: 'Sharad Ritu',
        months: 'September – October',
        weather: 'Post-monsoon clear skies and pleasant transitional temperatures across the subcontinent.',
        harvest: 'Newly harvested paddy, sugarcane jaggery (gur), wetland lotus seeds (makhana), and coconut.',
        festivals: 'Sharad Navratri, Durga Puja, Dussehra, and Chhath Puja.',
        tradition: 'Ceremonial prasad offerings including wheat-jaggery thekua, temple dalma, and coconut-chhena confections.'
    },
    'Winter': {
        ritu: 'Hemant & Shishir Ritu',
        months: 'November – February',
        weather: 'Crisp winter mornings, northern plain fog, and brisk Himalayan mountain air.',
        harvest: 'Mustard greens (sarson), bathua, spinach, winter roots, sesame seeds (til), and freshly pressed mustard oil.',
        festivals: 'Makar Sankranti, Pongal, Lohri, and Magh Bihu harvest celebrations.',
        tradition: 'Slow-cooked sarson saag with makki roti, ember-baked litti chokha, sesame tilkut, and hot mountain thukpa.'
    },
    'Spring': {
        ritu: 'Vasant Ritu',
        months: 'March – April',
        weather: 'Gentle warming breezes and blooming mustard fields marking seasonal renewal.',
        harvest: 'Spring wheat, chickpeas, green cardamom, and fragrant saffron threads.',
        festivals: 'Vasant Panchami and Holi.',
        tradition: 'Cardamom-spiced puran poli, celebratory malpua soaked in light syrup, and seasonal harvest sweets.'
    },
    'Year-round': {
        ritu: 'Sarva-Ritu Staples',
        months: 'All Twelve Months',
        weather: 'Perennial household staples prepared across changing agro-climatic cycles.',
        harvest: 'Aged rice grains, dried lentils (toor, chana, urad), whole wheat, and dried pantry spices.',
        festivals: 'Daily communal meals, regional temple offerings, and family gatherings.',
        tradition: 'Wild fermented batters (dosa, dhokla, appam), traditional lentil stews, and regional breads.'
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    await loadSeasons();
});

async function loadSeasons() {
    try {
        const response = await fetch('/api/seasons');
        const json = await response.json();

        if (json.success && json.data) {
            allSeasons = json.data;
            renderSeasonTabs();

            const params = new URLSearchParams(window.location.search);
            const urlSeason = params.get('season');

            if (urlSeason && allSeasons.some(s => s.name.toLowerCase() === urlSeason.toLowerCase())) {
                const found = allSeasons.find(s => s.name.toLowerCase() === urlSeason.toLowerCase());
                selectSeason(found.name);
            } else {
                selectSeason('Winter');
            }
        }
    } catch (err) {
        console.error('Failed to load seasons:', err);
    }
}

function renderSeasonTabs() {
    const tabsContainer = document.getElementById('seasonTabs');
    if (!tabsContainer) return;

    tabsContainer.innerHTML = allSeasons.map(s => {
        const ctx = seasonalContexts[s.name] || { ritu: 'Traditional', months: 'Seasonal' };
        return `
            <button type="button" class="season-tab-btn" role="tab" data-season="${escapeHtml(s.name)}" onclick="selectSeason('${escapeHtml(s.name)}')">
                <small style="display:block; font-size:0.68rem; text-transform:uppercase; letter-spacing:0.1em; opacity:0.85;">${escapeHtml(ctx.ritu)}</small>
                <div style="font-family:var(--font-display); font-size:1.2rem; margin:0.15rem 0;">${escapeHtml(s.name)}</div>
                <span style="font-size:0.78rem; opacity:0.85;">${s.food_count || 0} Dishes</span>
            </button>
        `;
    }).join('');
}

window.selectSeason = async function(seasonName) {
    activeSeason = seasonName;

    document.querySelectorAll('#seasonTabs .season-tab-btn').forEach(btn => {
        const isActive = btn.getAttribute('data-season') === seasonName;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });

    const newUrl = `${window.location.pathname}?season=${encodeURIComponent(seasonName)}`;
    window.history.replaceState({ season: seasonName }, '', newUrl);

    const seasonMeta = allSeasons.find(s => s.name.toLowerCase() === seasonName.toLowerCase());
    const banner = document.getElementById('seasonDetailBox');
    const ctx = seasonalContexts[seasonName] || seasonalContexts['Year-round'];

    if (banner && seasonMeta) {
        banner.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr auto; gap: 1.5rem; align-items: start;">
                <div>
                    <span class="section-index-label">${escapeHtml(ctx.ritu)} · ${escapeHtml(ctx.months)}</span>
                    <h2 style="font-family: var(--font-display); font-size: 2.15rem; color: var(--brand-primary); line-height: 1.15;">
                        ${escapeHtml(seasonMeta.name)} Culinary Traditions
                    </h2>
                    <p style="font-size: 1.02rem; color: var(--text-muted); margin-top: 0.75rem; line-height: 1.68;">
                        ${escapeHtml(seasonMeta.description)}
                    </p>
                </div>
                <div style="background-color: var(--brand-primary); color: var(--surface-white); padding: 0.75rem 1.25rem; text-align: center;">
                    <div style="font-family: var(--font-display); font-size: 2rem; line-height: 1; color: var(--accent-gold);">${seasonMeta.food_count}</div>
                    <div style="font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; margin-top: 0.25rem;">Archived Dishes</div>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-top: 1.75rem; padding-top: 1.25rem; border-top: 1px solid var(--border-color);">
                <div style="background: var(--bg-primary); padding: 1rem; border: 1px solid var(--border-color);">
                    <strong style="font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--brand-primary); display: block; margin-bottom: 0.35rem;">Weather &amp; Climate</strong>
                    <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.55;">${escapeHtml(ctx.weather)}</p>
                </div>
                <div style="background: var(--bg-primary); padding: 1rem; border: 1px solid var(--border-color);">
                    <strong style="font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--brand-primary); display: block; margin-bottom: 0.35rem;">Crop Availability</strong>
                    <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.55;">${escapeHtml(ctx.harvest)}</p>
                </div>
                <div style="background: var(--bg-primary); padding: 1rem; border: 1px solid var(--border-color);">
                    <strong style="font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--brand-primary); display: block; margin-bottom: 0.35rem;">Festivals &amp; Observances</strong>
                    <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.55;">${escapeHtml(ctx.festivals)}</p>
                </div>
                <div style="background: var(--bg-primary); padding: 1rem; border: 1px solid var(--border-color);">
                    <strong style="font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--brand-primary); display: block; margin-bottom: 0.35rem;">Culinary Practices</strong>
                    <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.55;">${escapeHtml(ctx.tradition)}</p>
                </div>
            </div>

            <div class="archival-callout" style="margin-top: 1.25rem;">
                <strong>Simplified Cultural Classification:</strong> Classical Shad-Ritu traditions recognize six nuanced Indian seasons spanning distinct climatic regions. For digital indexing, this portal maps dishes onto simplified seasonal categories purely for cultural and agricultural context—not medical advice.
            </div>
        `;
    }

    await loadFoodsForSeason(seasonName);
};

async function loadFoodsForSeason(seasonName) {
    const grid = document.getElementById('seasonFoodsGrid');
    if (!grid) return;

    grid.innerHTML = `
        <div class="state-container" style="grid-column: 1 / -1;">
            <div class="spinner"></div>
            <h3 class="state-title">Loading ${escapeHtml(seasonName)} Dishes...</h3>
        </div>
    `;

    try {
        const response = await fetch(`/api/foods?season=${encodeURIComponent(seasonName)}`);
        const json = await response.json();

        if (!response.ok || !json.success) {
            throw new Error(json.message || 'Failed to fetch seasonal foods.');
        }

        const foods = json.data || [];

        if (foods.length === 0) {
            grid.innerHTML = `
                <div class="state-container" style="grid-column: 1 / -1;">
                    <h3 class="state-title">No Seasonal Dishes Found</h3>
                    <p class="state-desc">No dishes cataloged under ${escapeHtml(seasonName)} yet.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = foods.map(f => createFoodCardHtml(f)).join('');
    } catch (err) {
        grid.innerHTML = `
            <div class="state-container" style="grid-column: 1 / -1;">
                <h3 class="state-title">Error Loading Seasonal Records</h3>
                <p class="state-desc">${escapeHtml(err.message)}</p>
            </div>
        `;
    }
}
