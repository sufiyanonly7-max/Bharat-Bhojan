/**
 * BHARAT BHOJAN — TASTE OF INDIA
 * Food Details Story Page Renderer
 * Includes required sections: About This Food, Traditional Ingredients, How It Is Traditionally Prepared,
 * Cultural Significance, Seasonal Connection, Festivals & Occasions, Traditional Serving Style, Sources & References, You May Also Explore.
 */

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');

    if (!slug) {
        showError('No dish slug specified in request URL.');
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
        showError('Failed to connect to the Bharat Bhojan database.');
    }
}

function renderFoodDetail(food) {
    document.title = `${food.name} | Bharat Bhojan — Taste of India`;

    const mainContainer = document.getElementById('foodDetailContent');
    const isVeg = food.veg_type === 'Vegetarian';
    const dietClass = isVeg ? 'veg' : 'non-veg';
    const media = resolveFoodMedia(food);

    const seasonNames = (food.seasons || []).map(s => s.name || s);
    const seasonsText = seasonNames.length > 0 ? seasonNames.join(', ') : 'Year-round';

    const ingredientsHtml = (food.ingredients && food.ingredients.length > 0)
        ? food.ingredients.map(ing => `
            <li class="ingredient-item">
                <span>
                    ${ing.is_primary ? `<span class="ingredient-primary-dot" title="Key traditional ingredient"></span>` : ''}
                    <strong>${escapeHtml(ing.name)}</strong>
                </span>
                <span class="ingredient-note">${escapeHtml(ing.quantity_or_note || 'Traditional proportion')}</span>
            </li>
        `).join('')
        : `<p style="font-size: 0.9rem; color: var(--text-subtle);">Ingredient details are being documented.</p>`;

    const referencesHtml = (food.references && food.references.length > 0)
        ? food.references.map(r => `
            <div class="reference-card">
                <span class="reference-type-pill">${escapeHtml(r.source_type || 'Source')}</span>
                <div style="font-weight: 700; font-size: 0.94rem; color: var(--text-primary); margin-bottom: 0.2rem;">${escapeHtml(r.title)}</div>
                <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 0.45rem;">
                    ${escapeHtml(r.author || r.publisher || '')} ${r.publication_year ? `(${r.publication_year})` : ''}
                </div>
                ${r.url ? `<a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" class="view-dish-link" style="font-size: 0.8rem;">View Source ↗</a>` : ''}
            </div>
        `).join('')
        : `<p style="font-size: 0.88rem; color: var(--text-subtle);">References cataloged in the project bibliography.</p>`;

    const relatedHtml = (food.related_dishes && food.related_dishes.length > 0)
        ? `
            <section class="section section-soft-peach">
                <div class="container">
                    <div class="section-header-row">
                        <div>
                            <span class="section-kicker">Continue Discovering</span>
                            <h2 class="section-title" style="font-size: 2rem;">You May Also Explore</h2>
                        </div>
                        <a href="/explore.html?region=${encodeURIComponent(food.region_name)}" class="btn btn-secondary btn-sm">More from ${escapeHtml(food.region_name)} →</a>
                    </div>
                    <div class="foods-grid">
                        ${food.related_dishes.map(r => createFoodCardHtml(r)).join('')}
                    </div>
                </div>
            </section>
        `
        : '';

    mainContainer.innerHTML = `
        <!-- Appetizing Food Story Hero -->
        <header class="food-story-hero">
            <div class="container">
                <a href="/explore.html" class="view-dish-link" style="font-size: 0.9rem;">← Back to Explore Foods</a>

                <div class="food-story-hero-grid">
                    <div class="food-story-photo-wrap">
                        <img
                            src="${escapeHtml(media.src)}"
                            alt="${escapeHtml(food.name)} — Traditional dish of ${escapeHtml(food.state_name)}"
                            onerror="handleImageError(this, '${escapeHtml(media.fallback)}')"
                        />
                    </div>

                    <div>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.85rem;">
                            <span class="diet-tag ${dietClass}">${isVeg ? '● Vegetarian' : '▲ Non-Vegetarian'}</span>
                            <span class="season-pill">${escapeHtml(food.category_name)}</span>
                            <span class="season-pill">${escapeHtml(seasonsText)}</span>
                            ${!media.isPhoto ? `<span class="dish-illus-pill">Traditional Dish Illustration</span>` : ''}
                        </div>

                        <h1 class="food-story-title">${escapeHtml(food.name)}</h1>
                        ${food.local_name ? `<p class="food-story-native">${escapeHtml(food.local_name)}</p>` : ''}
                        <p class="food-story-lead">${escapeHtml(food.short_description)}</p>

                        <div class="food-quick-facts">
                            <div class="food-fact-chip">
                                <small>State</small>
                                <strong>${escapeHtml(food.state_name)}</strong>
                            </div>
                            <div class="food-fact-chip">
                                <small>Region</small>
                                <strong>${escapeHtml(food.region_name)}</strong>
                            </div>
                            <div class="food-fact-chip">
                                <small>Category</small>
                                <strong>${escapeHtml(food.category_name)}</strong>
                            </div>
                            <div class="food-fact-chip">
                                <small>Best Season</small>
                                <strong>${escapeHtml(seasonsText)}</strong>
                            </div>
                        </div>

                        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
                            <a href="/explore.html?state=${encodeURIComponent(food.state_name)}" class="btn btn-primary btn-sm">More from ${escapeHtml(food.state_name)} →</a>
                            <a href="/regions.html?region=${encodeURIComponent(food.region_name)}" class="btn btn-secondary btn-sm">Explore ${escapeHtml(food.region_name)}</a>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Two-Column Warm Food Story Content -->
        <main class="container food-story-layout">
            <div>
                <section class="story-card">
                    <h2 class="story-card-title">About This Food</h2>
                    <p class="story-prose">${escapeHtml(food.short_description)}</p>
                    <div class="warm-note-box" style="margin-top: 1rem;">
                        <strong>Regional Authenticity Note:</strong> Preparation steps, spices, and accompaniments naturally vary from one household and district to another. This story captures well-documented traditional foundations.
                    </div>
                </section>

                ${food.traditional_preparation && food.traditional_preparation.trim() ? `
                    <section class="story-card">
                        <h2 class="story-card-title">How It Is Traditionally Prepared</h2>
                        <p class="story-prose">${escapeHtml(food.traditional_preparation)}</p>
                    </section>
                ` : ''}

                ${food.cultural_context && food.cultural_context.trim() ? `
                    <section class="story-card">
                        <h2 class="story-card-title">Cultural Significance</h2>
                        <p class="story-prose">${escapeHtml(food.cultural_context)}</p>
                    </section>
                ` : ''}

                ${food.seasonality_notes && food.seasonality_notes.trim() ? `
                    <section class="story-card">
                        <h2 class="story-card-title">Seasonal Connection</h2>
                        <p class="story-prose">${escapeHtml(food.seasonality_notes)}</p>
                    </section>
                ` : ''}

                ${food.festival_context && food.festival_context.trim() ? `
                    <section class="story-card">
                        <h2 class="story-card-title">Festivals &amp; Occasions</h2>
                        <p class="story-prose">${escapeHtml(food.festival_context)}</p>
                    </section>
                ` : ''}

                ${food.serving_tradition && food.serving_tradition.trim() ? `
                    <section class="story-card">
                        <h2 class="story-card-title">Traditional Serving Style</h2>
                        <p class="story-prose">${escapeHtml(food.serving_tradition)}</p>
                    </section>
                ` : ''}
            </div>

            <!-- Right Ingredients & Sources Cards -->
            <aside aria-label="Traditional Ingredients and Sources">
                <section class="story-card">
                    <h2 class="story-card-title">Traditional Ingredients</h2>
                    <p style="font-size: 0.78rem; color: var(--text-subtle); margin-bottom: 0.75rem;">
                        <span class="ingredient-primary-dot"></span> Highlights signature staple ingredient
                    </p>
                    <ul class="ingredients-ledger">
                        ${ingredientsHtml}
                    </ul>
                </section>

                <section class="story-card">
                    <h2 class="story-card-title">Sources &amp; References</h2>
                    ${referencesHtml}
                </section>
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
                <h2 class="state-title">Dish Not Found</h2>
                <p class="state-desc">We could not find a traditional food entry matching <strong>"${escapeHtml(slug)}"</strong>.</p>
                <a href="/explore.html" class="btn btn-primary">Explore All Traditional Foods</a>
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
                <h2 class="state-title">Unable to Load Dish</h2>
                <p class="state-desc">${escapeHtml(message)}</p>
                <a href="/explore.html" class="btn btn-secondary">Back to Explore Foods</a>
            </div>
        </div>
    `;
}
