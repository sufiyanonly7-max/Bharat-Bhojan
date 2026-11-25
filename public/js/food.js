/**
 * BHARAT BHOJAN — THE INDIAN FOOD ATLAS
 * Food Details Encyclopedia Page Renderer
 */

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');

    if (!slug) {
        showError('No food entry slug specified in request URL.');
        return;
    }

    loadFoodDetail(slug);
});

async function loadFoodDetail(slug) {
    const mainContainer = document.getElementById('foodDetailContent');
    if (!mainContainer) return;

    try {
        const response = await fetch(`/api/foods/${encodeURIComponent(slug)}`);
        const json = await response.json();

        if (!response.ok || !json.success || !json.data) {
            showNotFound(slug);
            return;
        }

        renderFoodDetail(json.data);
    } catch (err) {
        console.error('Error loading food details:', err);
        showError('Failed to communicate with database server.');
    }
}

function renderFoodDetail(food) {
    document.title = `${food.name} | Bharat Bhojan — The Indian Food Atlas`;

    const mainContainer = document.getElementById('foodDetailContent');
    const isVeg = food.veg_type === 'Vegetarian';
    const dietClass = isVeg ? 'veg' : 'non-veg';

    const seasonNames = (food.seasons || []).map(s => s.name || s);
    const seasonsText = seasonNames.length > 0 ? seasonNames.join(', ') : 'All Seasons';

    const ingredientsHtml = (food.ingredients && food.ingredients.length > 0)
        ? food.ingredients.map(ing => `
            <li class="ingredient-item">
                <span>
                    ${ing.is_primary ? `<span class="ingredient-primary-dot" title="Key ingredient"></span>` : ''}
                    <strong>${escapeHtml(ing.name)}</strong>
                </span>
                <span class="ingredient-note">${escapeHtml(ing.quantity_or_note || 'Traditional proportion')}</span>
            </li>
        `).join('')
        : `<p style="font-size: 0.9rem; color: var(--text-subtle);">Ingredient records currently being archived.</p>`;

    const referencesHtml = (food.references && food.references.length > 0)
        ? food.references.map(r => `
            <div class="reference-item">
                <span class="reference-type-pill">${escapeHtml(r.source_type || 'Archive')}</span>
                <div style="font-weight: 700; font-size: 0.92rem; color: var(--text-primary); margin-bottom: 0.2rem;">${escapeHtml(r.title)}</div>
                <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 0.4rem;">
                    ${escapeHtml(r.author || '')} ${r.publication_year ? `(${r.publication_year})` : ''}
                </div>
                ${r.url ? `<a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" class="atlas-entry-link" style="font-size: 0.76rem;">Consult Source ↗</a>` : ''}
            </div>
        `).join('')
        : `<p style="font-size: 0.88rem; color: var(--text-subtle);">Source citations pending archival indexing.</p>`;

    const relatedHtml = (food.related_dishes && food.related_dishes.length > 0)
        ? `
            <section class="section section-surface-muted">
                <div class="container">
                    <div class="editorial-header">
                        <div>
                            <span class="section-index-label">Related Entries</span>
                            <h2 class="editorial-heading" style="font-size: 2rem;">Continue Exploring the Region &amp; Category</h2>
                        </div>
                        <a href="/explore.html?region=${encodeURIComponent(food.region_name)}" class="btn btn-secondary btn-sm">Explore More from ${escapeHtml(food.region_name)} →</a>
                    </div>
                    <div class="foods-grid">
                        ${food.related_dishes.map(r => `
                            <article class="atlas-tile">
                                <div class="atlas-tile-top">
                                    <span>${escapeHtml(r.state_name)}</span>
                                    <span class="diet-tag ${r.veg_type === 'Vegetarian' ? 'veg' : 'non-veg'}">${escapeHtml(r.veg_type)}</span>
                                </div>
                                <a href="/food.html?slug=${encodeURIComponent(r.slug)}" class="atlas-tile-media">
                                    <img src="${escapeHtml(r.image_url || '/assets/images/placeholder.svg')}" alt="${escapeHtml(r.name)}" loading="lazy" onerror="handleImageError(this)" />
                                </a>
                                <div class="atlas-tile-body">
                                    <span class="atlas-tile-cat-inline">${escapeHtml(r.category_name)}</span>
                                    <h3 class="atlas-tile-title"><a href="/food.html?slug=${encodeURIComponent(r.slug)}">${escapeHtml(r.name)}</a></h3>
                                    ${r.local_name ? `<p class="atlas-tile-native">${escapeHtml(r.local_name)}</p>` : ''}
                                    <div class="atlas-tile-footer" style="margin-top: auto;">
                                        <span style="font-size: 0.74rem; color: var(--text-subtle);">Related Entry</span>
                                        <a href="/food.html?slug=${encodeURIComponent(r.slug)}" class="atlas-entry-link">Read Entry ↗</a>
                                    </div>
                                </div>
                            </article>
                        `).join('')}
                    </div>
                </div>
            </section>
        `
        : '';

    mainContainer.innerHTML = `
        <!-- Encyclopedia Article Hero -->
        <header class="encyclopedia-hero">
            <div class="container">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                    <a href="/explore.html" class="atlas-entry-link">← Return to Food Atlas</a>
                    <span style="font-size: 0.76rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-subtle);">
                        Atlas Record #${String(food.id).padStart(2, '0')} · ${escapeHtml(food.state_name)}
                    </span>
                </div>

                <div class="encyclopedia-hero-grid">
                    <div>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem;">
                            <span class="diet-tag ${dietClass}">${escapeHtml(food.veg_type)}</span>
                            <span class="atlas-season-pill">${escapeHtml(food.category_name)}</span>
                            <span class="atlas-season-pill">${escapeHtml(food.region_name)}</span>
                        </div>
                        <h1 class="encyclopedia-title">${escapeHtml(food.name)}</h1>
                        ${food.local_name ? `<p class="encyclopedia-native">${escapeHtml(food.local_name)}</p>` : ''}
                        <p class="encyclopedia-lead">${escapeHtml(food.short_description)}</p>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
                            <a href="/explore.html?state=${encodeURIComponent(food.state_name)}" class="btn btn-secondary btn-sm">More from ${escapeHtml(food.state_name)} →</a>
                            <a href="/regions.html?region=${encodeURIComponent(food.region_name)}" class="btn btn-secondary btn-sm">${escapeHtml(food.region_name)} Atlas →</a>
                        </div>
                    </div>

                    <div class="encyclopedia-plate-box">
                        <img
                            src="${escapeHtml(food.image_url || '/assets/images/placeholder.svg')}"
                            alt="${escapeHtml(food.name)}"
                            onerror="handleImageError(this)"
                        />
                        <div style="display: flex; justify-content: space-between; font-size: 0.74rem; color: var(--text-subtle); padding-top: 0.6rem; text-transform: uppercase; letter-spacing: 0.08em;">
                            <span>Archival Plate Illustration</span>
                            <span>${escapeHtml(food.state_name)} · ${escapeHtml(food.region_name)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Two-Column Encyclopedia Article Body -->
        <main class="container article-layout">
            <div>
                ${food.cultural_context && food.cultural_context.trim() ? `
                    <article class="article-section-block">
                        <span class="article-section-num">01 / Cultural &amp; Historical Significance</span>
                        <h2 class="article-section-title">Origins &amp; Regional Heritage</h2>
                        <p class="article-prose">${escapeHtml(food.cultural_context)}</p>
                        <div class="archival-callout" style="margin-top: 1.5rem;">
                            <strong>Note on Household Variations:</strong> Culinary techniques, proportions, and accompaniments naturally differ across specific villages, communities, and households. This archive documents representative cultural baselines.
                        </div>
                    </article>
                ` : ''}

                ${food.traditional_preparation && food.traditional_preparation.trim() ? `
                    <article class="article-section-block">
                        <span class="article-section-num">02 / Culinary Craftsmanship</span>
                        <h2 class="article-section-title">Traditional Preparation Traditions</h2>
                        <p class="article-prose">${escapeHtml(food.traditional_preparation)}</p>
                    </article>
                ` : ''}

                ${food.seasonality_notes && food.seasonality_notes.trim() ? `
                    <article class="article-section-block">
                        <span class="article-section-num">03 / Agro-Climatic Rhythm</span>
                        <h2 class="article-section-title">Seasonality &amp; Ritu Associations</h2>
                        <p class="article-prose">${escapeHtml(food.seasonality_notes)}</p>
                    </article>
                ` : ''}

                ${food.festival_context && food.festival_context.trim() ? `
                    <article class="article-section-block">
                        <span class="article-section-num">04 / Ceremonial &amp; Community Role</span>
                        <h2 class="article-section-title">Festival &amp; Occasion Associations</h2>
                        <p class="article-prose">${escapeHtml(food.festival_context)}</p>
                    </article>
                ` : ''}

                ${food.serving_tradition && food.serving_tradition.trim() ? `
                    <article class="article-section-block">
                        <span class="article-section-num">05 / Accompaniments</span>
                        <h2 class="article-section-title">Serving Customs &amp; Traditions</h2>
                        <p class="article-prose">${escapeHtml(food.serving_tradition)}</p>
                    </article>
                ` : ''}
            </div>

            <!-- Editorial Dossier Sidebar -->
            <aside class="dossier-sidebar" aria-label="Entry Metadata and Sources">
                <div class="dossier-card">
                    <h3 class="dossier-card-title">Archival Index</h3>
                    <div class="spec-row"><span class="spec-label">State</span><span class="spec-value">${escapeHtml(food.state_name)}</span></div>
                    <div class="spec-row"><span class="spec-label">Zone</span><span class="spec-value">${escapeHtml(food.region_name)}</span></div>
                    <div class="spec-row"><span class="spec-label">Category</span><span class="spec-value">${escapeHtml(food.category_name)}</span></div>
                    <div class="spec-row"><span class="spec-label">Classification</span><span class="spec-value">${escapeHtml(food.veg_type)}</span></div>
                    <div class="spec-row" style="border-bottom: none;"><span class="spec-label">Seasonality</span><span class="spec-value">${escapeHtml(seasonsText)}</span></div>
                </div>

                <div class="dossier-card">
                    <h3 class="dossier-card-title">Ingredients Ledger</h3>
                    <p style="font-size: 0.78rem; color: var(--text-subtle); margin-bottom: 0.75rem;">
                        <span class="ingredient-primary-dot"></span> Indicates primary defining ingredient
                    </p>
                    <ul class="ingredients-ledger">
                        ${ingredientsHtml}
                    </ul>
                </div>

                <div class="dossier-card">
                    <h3 class="dossier-card-title">Source Citations</h3>
                    ${referencesHtml}
                </div>
            </aside>
        </main>

        ${relatedHtml}
    `;
}

function showNotFound(slug) {
    const mainContainer = document.getElementById('foodDetailContent');
    if (!mainContainer) return;
    mainContainer.innerHTML = `
        <div class="container section">
            <div class="state-container">
                <h2 class="state-title">Atlas Entry Not Found</h2>
                <p class="state-desc">No culinary record found for identifier: <strong>"${escapeHtml(slug)}"</strong>.</p>
                <a href="/explore.html" class="btn btn-primary">Return to Food Atlas</a>
            </div>
        </div>
    `;
}

function showError(message) {
    const mainContainer = document.getElementById('foodDetailContent');
    if (!mainContainer) return;
    mainContainer.innerHTML = `
        <div class="container section">
            <div class="state-container">
                <h2 class="state-title">Unable to Load Record</h2>
                <p class="state-desc">${escapeHtml(message)}</p>
                <a href="/explore.html" class="btn btn-secondary">Return to Food Atlas</a>
            </div>
        </div>
    `;
}
