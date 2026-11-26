/**
 * BHARAT BHOJAN — TASTE OF INDIA
 * Visual Seasonal Foods Explorer (Photo-Backed Seasonal Contexts)
 */

let allSeasons = [];
let activeSeason = 'Winter';

const seasonalContexts = {
    'Summer': {
        ritu: 'Grishma Ritu',
        months: 'April – June',
        img: '/assets/images/foods/sattu-sharbat.webp',
        caption: 'Chilled Sattu Ghol (Sharbat) in summer',
        harvest: 'Roasted Bengal gram (sattu), barley, green mangoes, cucumbers, and cooling herbs.',
        festivals: 'Baisakhi, Poila Boishakh, and regional harvest fairs.',
        tradition: 'Cooling roasted gram sharbats, light sour fish broths like Masor Tenga, and simple hydrating grains.'
    },
    'Monsoon': {
        ritu: 'Varsha Ritu',
        months: 'July – August',
        img: '/assets/images/foods/kadhi-pakora.webp',
        caption: 'Warm spiced Kadhi Pakora for monsoon evenings',
        harvest: 'Fresh sweetcorn (bhutta), tender monsoon greens, ginger, turmeric, and aromatic spices.',
        festivals: 'Teej, Raksha Bandhan, and Krishna Janmashtami.',
        tradition: 'Hot spiced Kadhi Pakora, monsoon corn snacks, and freshly tempered lentil broths.'
    },
    'Autumn': {
        ritu: 'Sharad Ritu',
        months: 'September – October',
        img: '/assets/images/foods/thekua.webp',
        caption: 'Golden Chhath Puja Thekua cookies',
        harvest: 'Freshly milled sugarcane jaggery, wetland lotus seeds (makhana), new paddy, and coconut.',
        festivals: 'Sharad Navratri, Durga Puja, Dussehra, and Chhath Puja.',
        tradition: 'Ceremonial prasad offerings like wheat-jaggery Thekua, Makhana Kheer, and temple Dalma.'
    },
    'Winter': {
        ritu: 'Hemant & Shishir Ritu',
        months: 'November – February',
        img: '/assets/images/foods/gaya-tilkut.webp',
        caption: 'Crisp sesame and jaggery Gaya Tilkut',
        harvest: 'Mustard greens (sarson), bathua, roasted sesame seeds (til), and freshly pressed mustard oil.',
        festivals: 'Makar Sankranti, Pongal, Lohri, and Magh Bihu.',
        tradition: 'Slow-cooked Sarson Ka Saag with Makki Di Roti, charcoal-baked Litti Chokha, Gaya Tilkut, and steaming Himalayan Thukpa.'
    },
    'Spring': {
        ritu: 'Vasant Ritu',
        months: 'March – April',
        img: '/assets/images/foods/puran-poli.webp',
        caption: 'Saffron & cardamom spiced Puran Poli for Holi and Gudi Padwa',
        harvest: 'New spring wheat, golden chana dal, cardamom, and tender spring greens.',
        festivals: 'Vasant Panchami, Holi, Ugadi, and Gudi Padwa.',
        tradition: 'Syrup-soaked festive Malpua, ghee-brushed Puran Poli, and spring celebration sweets.'
    },
    'Year-round': {
        ritu: 'Sarva-Ritu Everyday Staples',
        months: 'All Twelve Months',
        img: '/assets/images/foods/masala-dosa.webp',
        caption: 'Classic crisp Masala Dosa with sambar and coconut chutney',
        harvest: 'Aged rice, split urad and chana dals, whole wheat, and sun-dried pantry spices.',
        festivals: 'Daily family tables, breakfast tiffin traditions, and regional temple feasts.',
        tradition: 'Wild-fermented dosas, appams, spongy khaman dhokla, crisp morning poha, and everyday dals.'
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
        const ctx = seasonalContexts[s.name] || { ritu: 'Seasonal' };
        return `
            <button type="button" class="season-tab-btn" role="tab" data-season="${escapeHtml(s.name)}" onclick="selectSeason('${escapeHtml(s.name)}')">
                <small style="display:block; font-size:0.68rem; text-transform:uppercase; letter-spacing:0.08em; opacity:0.8;">${escapeHtml(ctx.ritu)}</small>
                <div style="font-family:var(--font-display); font-size:1.18rem; font-weight:700; margin:0.15rem 0;">${escapeHtml(s.name)}</div>
                <span style="font-size:0.76rem; opacity:0.85;">${s.food_count || 0} Dishes</span>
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
            <div class="zone-showcase-grid">
                <div>
                    <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
                        <span class="section-kicker" style="margin-bottom: 0;">${escapeHtml(ctx.ritu)} · ${escapeHtml(ctx.months)}</span>
                        <span class="season-pill">${seasonMeta.food_count || 0} Seasonal Dishes</span>
                    </div>
                    <h2 style="font-family: var(--font-display); font-size: 2.15rem; color: var(--brand-primary); line-height: 1.15; margin-bottom: 0.75rem;">
                        ${escapeHtml(seasonMeta.name)} Culinary Traditions
                    </h2>
                    <p style="font-size: 1rem; color: var(--text-muted); line-height: 1.7; margin-bottom: 1.25rem;">
                        ${escapeHtml(seasonMeta.description)}
                    </p>

                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.85rem; margin-bottom: 1.25rem;">
                        <div style="background: var(--bg-primary); padding: 0.9rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                            <strong style="font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--brand-primary); display: block; margin-bottom: 0.25rem;">Seasonal Harvest</strong>
                            <p style="font-size: 0.85rem; color: var(--text-muted);">${escapeHtml(ctx.harvest)}</p>
                        </div>
                        <div style="background: var(--bg-primary); padding: 0.9rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                            <strong style="font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--brand-primary); display: block; margin-bottom: 0.25rem;">Festivals &amp; Kitchen Craft</strong>
                            <p style="font-size: 0.85rem; color: var(--text-muted);">${escapeHtml(ctx.festivals)} — ${escapeHtml(ctx.tradition)}</p>
                        </div>
                    </div>

                    <div class="warm-note-box">
                        <strong>Cultural Note:</strong> Seasonal groupings reflect traditional harvest calendars and festive customs across India for educational exploration rather than dietary or medical prescriptions.
                    </div>
                </div>

                <div>
                    <div class="food-story-photo-wrap" style="border-width: 4px;">
                        <img src="${escapeHtml(ctx.img)}" alt="${escapeHtml(ctx.caption)}" />
                    </div>
                    <p style="font-size: 0.8rem; color: var(--text-subtle); text-align: center; margin-top: 0.55rem;">
                        Featured ${escapeHtml(seasonMeta.name)} Dish: ${escapeHtml(ctx.caption)}
                    </p>
                </div>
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
                <h3 class="state-title">Error Loading Seasonal Dishes</h3>
                <p class="state-desc">${escapeHtml(err.message)}</p>
            </div>
        `;
    }
}
